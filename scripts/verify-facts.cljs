;; Re-fetch every entry in facts.edn from the live authority.
;;
;;   nbb scripts/verify-facts.cljs
;;
;; ── THREE EXIT CODES, ON PURPOSE
;;
;;   0  every entry checked and every entry agreed with the register
;;   1  the register is wrong about the world -- a page is gone, a law id no
;;      longer resolves, a repeal happened, a stub now dangles. A claim, from
;;      a run that was able to make claims.
;;   2  REFUSED. This run could not answer. Not a pass.
;;
;; The third code is the point. On this host the difference between them is
;; not academic. www.mext.go.jp serves Shift_JIS pages with no charset in the
;; header, so a verifier that decodes everything as UTF-8 gets replacement
;; characters where the Japanese was, every needle fails to match, and it
;; reports that the pages no longer say what the register says they say. They
;; say it. The verifier could not read them. Those two outcomes must not be
;; able to produce the same output, so an undecodable body REFUSES.
;;
;; ── WHY EACH CHECK IS THE CHECK IT IS
;;
;; Each non-obvious decision is forced by something measured against these
;; hosts on 2026-08-27, written out in facts.edn's header rather than repeated
;; here. In short:
;;
;;   page bodies are decoded with a FATAL UTF-8 decoder, because this host
;;   declares charset only inside the document and mixes UTF-8 and Shift_JIS
;;   across pages -- a mojibake needle failure is not a finding;
;;
;;   the meta-refresh stubs are decoded as Shift_JIS BY THEIR OWN CHECK, and
;;   that check asserts they are still not valid UTF-8, so a stub re-encoded
;;   upstream is reported rather than absorbed;
;;
;;   stub destinations are read out of the HTML, because a meta refresh is
;;   not an HTTP redirect: status is 200, there is no Location, and the
;;   difference between a live citation and a dead one is entirely inside the
;;   body;
;;
;;   the extension collision is re-proved every run, because the exact-title
;;   assertions in this file exist to catch it, and if .html ever stopped
;;   being a different document those assertions would be guarding nothing;
;;
;;   every page names its own host, and its needle is tested against THAT
;;   host's live 404 body -- the two page hosts have different missing pages
;;   and sharing one would test each host's needles against the other's.
;;
;; ── SELF-TESTS ASSERT THE REASON, NOT THE VERDICT
;;
;; A negative test that only asserts this failed counts a failure for the
;; wrong cause as a success. Every self-test below names the reason keyword it
;; expects, and the run REFUSES if a self-test returns any other reason --
;; including :ok. Each is paired with the opposite direction wherever a check
;; could otherwise be satisfied by a constant.

(ns verify-facts
  (:require ["fs" :as fs]
            [clojure.edn :as edn]
            [clojure.string :as str]))

(def ^:private ua "cloud-itonami-iso3166-jpn-mext facts verifier")

;; ── fetching ───────────────────────────────────────────────────────────────

(defn- sleep [ms] (js/Promise. (fn [res] (js/setTimeout res ms))))

(defn- decode-utf8-strict
  "nil when the bytes are not valid UTF-8. The caller must treat nil as
   REFUSED, never as an empty page: on this host that distinction is the
   difference between a dead citation and an unreadable one."
  [buf]
  (try (.decode (js/TextDecoder. "utf-8" #js {:fatal true}) buf)
       (catch :default _ nil)))

(defn- decode-as [enc buf]
  (try (.decode (js/TextDecoder. enc) buf)
       (catch :default _ nil)))

(defn- fetch-bytes
  "Bytes, not text. Decoding is a decision each check makes for itself,
   because it differs per page on this host and getting it wrong is silent."
  [url]
  (-> (js/fetch url #js {:redirect "follow" :headers #js {"User-Agent" ua}})
      (.then (fn [r] (.then (.arrayBuffer r)
                            (fn [ab] {:status (.-status r)
                                      :final-url (.-url r)
                                      :ctype (or (.get (.-headers r) "content-type") "")
                                      :bytes (js/Uint8Array. ab)}))))
      (.catch (fn [e] {:error (str e)}))))

(defn- fetch-status
  "Status only. Used for a stub's refresh target, where the question is
   whether the destination exists, not what it says."
  [url]
  (-> (js/fetch url #js {:redirect "follow" :headers #js {"User-Agent" ua}})
      (.then (fn [r] {:status (.-status r) :final-url (.-url r)}))
      (.catch (fn [e] {:error (str e)}))))

(defn- fetch-head
  "Do NOT follow. The only way to see that a citation an authority still
   publishes is a redirect rather than the page.

   A Location may be sent relative. Compared as-is against an absolute URL it
   would never match, and a verifier that fails every working redirect is as
   uninformative as one that passes every broken one. Resolved against the
   request URL, which is what a browser does."
  [url]
  (-> (js/fetch url #js {:redirect "manual" :headers #js {"User-Agent" ua}})
      (.then (fn [r]
               (let [loc (.get (.-headers r) "location")]
                 {:status (.-status r)
                  :location (when loc (.-href (js/URL. loc url)))
                  :location-raw loc})))
      (.catch (fn [e] {:error (str e)}))))

;; ── html ───────────────────────────────────────────────────────────────────

(defn- page-title [text]
  (when-let [m (re-find #"(?is)<title[^>]*>(.*?)</title>" (or text ""))]
    (str/trim (str/replace (second m) #"\s+" " "))))

(defn- meta-refresh-target
  "The URL out of <meta http-equiv=Refresh content=0;URL=...>. Returned raw,
   resolved by the caller against the stub's own URL."
  [text]
  (when-let [m (re-find #"(?is)http-equiv=[\"']?refresh[\"']?[^>]*content=[\"']([^\"']+)[\"']"
                        (or text ""))]
    (when-let [u (re-find #"(?i)url\s*=\s*(.+)$" (str/trim (second m)))]
      (str/trim (second u)))))

(defn- de-tag
  "Text with tags removed and whitespace collapsed. Needle tests run on this,
   not on raw HTML -- a needle that only matches inside an attribute or a
   script block is not the page saying it."
  [text]
  (-> (or text "")
      (str/replace #"(?is)<script.*?</script>" " ")
      (str/replace #"(?is)<style.*?</style>" " ")
      (str/replace #"<[^>]+>" " ")
      (str/replace #"\s+" " ")))

;; ── hosts ──────────────────────────────────────────────────────────────────
;;
;; Measured, not read off the register. Every later check depends on these
;; being true, so a host that has changed shape invalidates the checks written
;; against it rather than failing them.

(defn- measure-page-host
  "Prove this host's missing-page answer still discriminates, and capture the
   404 body so needles can be tested against it."
  [h]
  (let [probe (str (:host/missing-probe h) "zzz-no-such-page-9f3c2a1b8e/")]
    (-> (fetch-bytes probe)
        (.then
         (fn [miss]
           (-> (fetch-bytes (str "https://" (:host/name h) "/"))
               (.then
                (fn [live]
                  (let [miss-text (when-not (:error miss) (decode-utf8-strict (:bytes miss)))
                        live-text (when-not (:error live) (decode-utf8-strict (:bytes live)))]
                    (cond
                      (:error miss) {:refuse (str "could not reach " probe " — " (:error miss))}
                      (:error live) {:refuse (str "could not reach the host root — " (:error live))}

                      ;; A fabricated path answering 200 means this host has
                      ;; started serving soft 404s, and every page check below
                      ;; leans on status. REFUSED, not failed.
                      (not= (:status miss) (:host/missing-status h))
                      {:refuse (str "fabricated path " probe " answered " (:status miss)
                                    ", register says " (:host/missing-status h)
                                    ". Page checks on this host cannot be trusted.")}

                      (nil? miss-text)
                      {:refuse (str "this host's 404 body is no longer valid UTF-8. "
                                    "Needles cannot be tested against it, so no page "
                                    "check on " (:host/name h) " can be trusted this run.")}

                      (not= (page-title miss-text) (:host/missing-title h))
                      {:refuse (str "missing-page title is now " (pr-str (page-title miss-text))
                                    ", register says " (pr-str (:host/missing-title h)))}

                      ;; If the missing page and the front page answered alike
                      ;; the 404 would carry no information at all.
                      (and live-text (= (page-title miss-text) (page-title live-text)))
                      {:refuse "missing page and front page now share a title; the 404 no longer discriminates"}

                      :else
                      {:missing-status (:status miss)
                       :missing-title (page-title miss-text)
                       :missing-text (de-tag miss-text)}))))))))))

(defn- measure-extension-collision
  "Re-prove that the same numeric page id under .htm and .html is two
   different documents. If it ever stops being true that is not good news --
   it means facts.edn's header is stale about the trap the exact-title checks
   were written to catch, and this run must not keep leaning on it."
  [h]
  (if-not (:host/extension-collision-htm h)
    (js/Promise.resolve {:skip true})
    (-> (fetch-bytes (:host/extension-collision-htm h))
        (.then (fn [a]
                 (-> (fetch-bytes (:host/extension-collision-html h))
                     (.then (fn [b]
                              (let [ta (when-not (:error a) (decode-utf8-strict (:bytes a)))
                                    tb (when-not (:error b) (decode-utf8-strict (:bytes b)))]
                                (cond
                                  (or (:error a) (:error b))
                                  {:refuse (str "could not probe the extension pair — "
                                                (or (:error a) (:error b)))}

                                  (or (not= 200 (:status a)) (not= 200 (:status b)))
                                  {:refuse (str "the extension pair no longer both answer 200 ("
                                                (:status a) "/" (:status b)
                                                "). facts.edn describes them as a live collision.")}

                                  (or (nil? ta) (nil? tb))
                                  {:refuse "one half of the extension pair is no longer valid UTF-8"}

                                  (= (page-title ta) (page-title tb))
                                  {:refuse (str ".htm and .html at the same page id now share the title "
                                                (pr-str (page-title ta))
                                                ". The collision facts.edn documents is gone; re-measure "
                                                "the register before relying on its exact-title checks.")}

                                  :else
                                  {:collides true
                                   :htm-title (page-title ta)
                                   :html-title (page-title tb)})))))))))) 

;; ── statute check ──────────────────────────────────────────────────────────

(def ^:private live-token "None")
(def ^:private repeal-tokens #{"Repeal" "LossOfEffectiveness"})

(defn- read-repeal
  "repeal_status is the STRING None for a law in force. Neither truthiness nor
   a nil-comparison can read this field; only the literals can. Returns
   :in-force, :repealed, or :unknown -- and :unknown is REFUSED upstream,
   never guessed."
  [v]
  (cond (= v live-token) :in-force
        (contains? repeal-tokens v) :repealed
        :else :unknown))

(defn- check-statute [e api-base]
  (-> (fetch-bytes (str api-base (:statute/law-id e)))
      (.then
       (fn [r]
         (cond
           (:error r) {:reason :unreachable :detail (:error r)}

           (= 404 (:status r))
           {:reason :law-missing :detail (str (:statute/law-id e) " does not resolve")}

           (not= 200 (:status r))
           {:reason :status :detail (str "HTTP " (:status r))}

           :else
           (let [text (decode-utf8-strict (:bytes r))
                 json (when text (try (js->clj (js/JSON.parse text) :keywordize-keys true)
                                      (catch :default _ nil)))]
             (cond
               (nil? text) {:reason :undecodable :detail "response was not valid UTF-8"}
               (nil? json) {:reason :unparseable :detail "response was not JSON"}

               :else
               (let [rev (:revision_info json)
                     title (:law_title rev)
                     repeal (read-repeal (:repeal_status rev))]
                 (cond
                   (not= title (:statute/title e))
                   {:reason :law-title-changed
                    :detail (str "API says " (pr-str title)
                                 ", register says " (pr-str (:statute/title e)))}

                   (= repeal :unknown)
                   {:reason :repeal-unreadable
                    :detail (str "repeal_status was " (pr-str (:repeal_status rev))
                                 ", which is neither " (pr-str live-token)
                                 " nor one of " (pr-str repeal-tokens))}

                   (not= (= repeal :repealed) (boolean (:statute/repealed? e)))
                   {:reason :repeal-changed
                    :detail (str "API says " (name repeal)
                                 ", register says :statute/repealed? "
                                 (boolean (:statute/repealed? e)))}

                   :else
                   {:reason :ok
                    :detail (str (:law_num (:law_info json)) " · " (name repeal))})))))))))

;; ── page check ─────────────────────────────────────────────────────────────

(defn- check-page [e missing-text]
  (-> (fetch-bytes (:page/url e))
      (.then
       (fn [r]
         (cond
           (:error r) {:reason :unreachable :detail (:error r)}

           (not= 200 (:status r))
           {:reason :status :detail (str "HTTP " (:status r) " at " (:page/url e))}

           :else
           (let [text (decode-utf8-strict (:bytes r))]
             (cond
               ;; THE CENTRAL DISTINCTION ON THIS HOST. A body that is not
               ;; valid UTF-8 was served in some other encoding this host does
               ;; not declare in the header. Every Japanese needle would fail
               ;; to match, and reporting that as :needle-missing would be
               ;; claiming the page changed when the truth is it was not read.
               (nil? text)
               {:reason :undecodable
                :detail (str (:page/url e) " is not valid UTF-8. This host declares "
                             "charset only inside the document; the page was not read, "
                             "so nothing can be concluded about its content.")}

               :else
               (let [title (page-title text)
                     body (de-tag text)
                     needle (:page/must-contain e)]
                 (cond
                   (not= title (:page/title e))
                   {:reason :title
                    :detail (str "live title " (pr-str title)
                                 ", register says " (pr-str (:page/title e)))}

                   ;; Checked BEFORE presence. A needle that is on the missing
                   ;; page cannot distinguish this page from a deleted one, so
                   ;; finding it here proves nothing, and reporting a pass on
                   ;; it would be the exact failure this file exists to prevent.
                   (str/includes? missing-text needle)
                   {:reason :needle-on-404
                    :detail (str (pr-str needle)
                                 " is on this host's 404 body; it no longer distinguishes "
                                 "a live page from a deleted one")}

                   (not (str/includes? body needle))
                   {:reason :needle-missing
                    :detail (str (pr-str needle) " is not on the page")}

                   :else {:reason :ok :detail (str (.-length (:bytes r)) " B")})))))))))

(defn- check-redirect
  "The recorded :page/via is what an authority still publishes. Assert it
   still behaves as recorded: still redirects, and still lands where the
   register says it lands.

   :page/via-lands-at is a separate field from :page/url on purpose. A 301
   that upgrades http to https preserves the path, so the via can land on a
   different spelling of the same document than the one this register cites.
   Asserting the via lands on :page/url would assert something the host does
   not do, and would fail a redirect that is working exactly as recorded."
  [e]
  (if-not (:page/via e)
    (js/Promise.resolve {:reason :ok :detail "no via-path recorded"})
    (let [expected (or (:page/via-lands-at e) (:page/url e))]
      (-> (fetch-head (:page/via e))
          (.then
           (fn [r]
             (cond
               (:error r) {:reason :unreachable :detail (:error r)}

               (and (:page/redirects? e) (not (#{301 302 307 308} (:status r))))
               {:reason :redirect-vanished
                :detail (str (:page/via e) " answered " (:status r)
                             " directly; register records it as a redirect")}

               (and (:page/redirects? e) (not= (:location r) expected))
               {:reason :redirect-changed
                :detail (str "now lands at " (pr-str (:location r))
                             " (Location: " (pr-str (:location-raw r)) ")"
                             ", register says " (pr-str expected))}

               :else {:reason :ok :detail (str (:status r) " -> " expected)})))))))

;; ── meta-refresh stub check ────────────────────────────────────────────────

(defn- check-stub
  "A stub is 200 OK with no Location and the destination inside the HTML.
   Nothing at the HTTP layer distinguishes one whose target exists from one
   whose target is a 404, so the target is read out of the body and fetched.

   Decoded as the encoding the register records, and asserted to still NOT be
   valid UTF-8 -- a stub re-encoded upstream is a change in the citation
   surface and is reported rather than absorbed."
  [e]
  (-> (fetch-bytes (:stub/url e))
      (.then
       (fn [r]
         (cond
           (:error r) {:reason :unreachable :detail (:error r)}

           (not= 200 (:status r))
           {:reason :stub-status
            :detail (str "HTTP " (:status r) " at " (:stub/url e)
                         ", register records this stub as answering 200")}

           (some? (decode-utf8-strict (:bytes r)))
           {:reason :stub-encoding-changed
            :detail (str (:stub/url e) " is now valid UTF-8; register records it as "
                         (:stub/encoding e) ". The citation surface changed.")}

           :else
           (let [text (decode-as (:stub/encoding e) (:bytes r))
                 target (when text (meta-refresh-target text))]
             (cond
               (nil? text)
               {:reason :undecodable
                :detail (str "could not decode as " (:stub/encoding e))}

               (nil? target)
               {:reason :stub-no-refresh
                :detail (str (:stub/url e) " no longer carries a meta refresh. "
                             "It may have become a real page; re-measure it.")}

               (not= target (:stub/refresh-target e))
               {:reason :stub-target-changed
                :detail (str "refresh target is now " (pr-str target)
                             ", register says " (pr-str (:stub/refresh-target e)))}

               :else
               (let [resolved (.-href (js/URL. target (:stub/url e)))]
                 (if (not= resolved (:stub/resolves-to e))
                   (js/Promise.resolve
                    {:reason :stub-target-changed
                     :detail (str "refresh target resolves to " (pr-str resolved)
                                  ", register says " (pr-str (:stub/resolves-to e)))})
                   (-> (fetch-status resolved)
                       (.then (fn [t]
                                (cond
                                  (:error t) {:reason :unreachable :detail (:error t)}
                                  (not= (:status t) (:stub/target-status e))
                                  {:reason :stub-destination-changed
                                   :detail (str resolved " now answers " (:status t)
                                                ", register says " (:stub/target-status e))}
                                  :else
                                  {:reason :ok
                                   :detail (str "200 stub -> " target " -> "
                                                (:status t))})))))))))))))

;; ── self-tests ─────────────────────────────────────────────────────────────

(defn- self-tests [api-base mext-missing mext-host jsps-missing]
  (let [want (fn [label expected p]
               (.then p (fn [r]
                          {:label label :expected expected :got (:reason r)
                           :ok? (= (:reason r) expected) :detail (:detail r)})))]
    (js/Promise.all
     #js
     [;; 1. A fabricated law id must be reported missing.
      (want "fabricated law id -> :law-missing" :law-missing
            (check-statute {:statute/law-id "999AC9999999999"
                            :statute/title "存在しない法律"
                            :statute/repealed? false} api-base))

      ;; 2. A real in-force law must pass. Without this, test 1 also passes
      ;;    against a verifier that reports everything missing.
      (want "real in-force law -> :ok" :ok
            (check-statute {:statute/law-id "322AC0000000026"
                            :statute/title "学校教育法"
                            :statute/repealed? false} api-base))

      ;; 3. THE TRUTHY-STRING TRAP, from the side that catches a wrong claim.
      (want "in-force law declared repealed -> :repeal-changed" :repeal-changed
            (check-statute {:statute/law-id "322AC0000000026"
                            :statute/title "学校教育法"
                            :statute/repealed? true} api-base))

      ;; 4. The repealed control, declared live, must be caught. e-Gov serves
      ;;    it at 200 with full text, so only the repeal field can catch it.
      (want "repealed ordinance declared live -> :repeal-changed" :repeal-changed
            (check-statute {:statute/law-id "416M60000480001"
                            :statute/title "大学等における技術に関する研究成果の民間事業者への移転の促進に関する法律施行規則"
                            :statute/repealed? false} api-base))

      ;; 5. ...and declared repealed it must pass. 4 and 5 together are what
      ;;    make the repeal check a check rather than a constant.
      (want "repealed ordinance declared repealed -> :ok" :ok
            (check-statute {:statute/law-id "416M60000480001"
                            :statute/title "大学等における技術に関する研究成果の民間事業者への移転の促進に関する法律施行規則"
                            :statute/repealed? true} api-base))

      ;; 6. A real law id under the wrong title must be caught, or a register
      ;;    entry could name one law and cite another.
      (want "right id, wrong title -> :law-title-changed" :law-title-changed
            (check-statute {:statute/law-id "322AC0000000026"
                            :statute/title "私立学校法"
                            :statute/repealed? false} api-base))

      ;; 7. A fabricated page must be caught by status.
      (want "fabricated page -> :status" :status
            (check-page {:page/url (str "https://" mext-host
                                        "/a_menu/koutou/zzz-no-such-page-4d1e7b/")
                         :page/title "どれでもない"
                         :page/must-contain "存在しない文字列"}
                        mext-missing))

      ;; 8. THE EXTENSION COLLISION, exercised on the real pair. The .html at
      ;;    the same numeric id is a different document; pointed at it with
      ;;    the .htm document's registered title, the check must catch it by
      ;;    title. This is the trap that makes exact-title assertion
      ;;    load-bearing on this host, and it is tested on the live pages
      ;;    rather than a synthetic one.
      (want "wrong extension, same page id -> :title" :title
            (check-page {:page/url (str "https://" mext-host
                                        "/a_menu/shinkou/hojyo/1412385_00004.html")
                         :page/title "令和2年度科学研究費助成事業（新学術領域研究（研究領域提案型））に係る中間・事後評価について：文部科学省"
                         :page/must-contain "科学研究費"}
                        mext-missing))

      ;; 9. ...and the same needle, on the same wrong document, would have
      ;;    PASSED. This is the test that proves the collision is dangerous
      ;;    rather than merely present: 科学研究費 is on both documents, so a
      ;;    verifier without the title assertion reports the wrong page as
      ;;    verified. If this ever stops returning :ok the header's claim
      ;;    about shared subject keywords is stale.
      (want "subject needle alone passes on the WRONG document -> :ok" :ok
            (check-page {:page/url (str "https://" mext-host
                                        "/a_menu/shinkou/hojyo/1412385_00004.html")
                         :page/title "学術変革領域研究（B）リンク集：文部科学省"
                         :page/must-contain "科学研究費"}
                        mext-missing))

      ;; 10. A SHIFT_JIS PAGE MUST REFUSE, NOT FAIL. The stub is real and
      ;;     really is Shift_JIS. Checked as an ordinary page it must come
      ;;     back :undecodable -- never :needle-missing, which would be a
      ;;     claim that the page changed.
      (want "shift_jis page checked as a page -> :undecodable" :undecodable
            (check-page {:page/url (str "https://" mext-host "/a_menu/koutou/ninka/index.htm")
                         :page/title "文部科学省"
                         :page/must-contain "設置認可"}
                        mext-missing))

      ;; 11. A needle genuinely absent from a live, readable page must FAIL,
      ;;     not refuse. :needle-missing and :undecodable are different claims
      ;;     and must not collapse into each other -- without this, test 10
      ;;     also passes against a verifier that refuses everything.
      (want "absent needle on a readable page -> :needle-missing" :needle-missing
            (check-page {:page/url (str "https://" mext-host "/a_menu/koutou/ninka/1368921.htm")
                         :page/title "大学の設置認可・届出制度：文部科学省"
                         :page/must-contain "この文字列はこのページにない9f3c"}
                        mext-missing))

      ;; 12. A needle that is site chrome must be REFUSED, not passed. 文部科学省
      ;;     really is on this host's 404 body, so this exercises the real
      ;;     trap on a real page.
      (want "needle that is site chrome -> :needle-on-404" :needle-on-404
            (check-page {:page/url (str "https://" mext-host "/")
                         :page/title "文部科学省"
                         :page/must-contain "文部科学省"}
                        mext-missing))

      ;; 13. The JSPS needles must be tested against the JSPS 404. Its own
      ;;     needle 公募情報 is absent from the ministry's 404 too, so this
      ;;     test would pass either way -- what it establishes is that the
      ;;     JSPS host measurement produced a usable body at all.
      (want "jsps page against the jsps 404 -> :ok" :ok
            (check-page {:page/url "https://www.jsps.go.jp/j-grantsinaid/"
                         :page/title "科学研究費助成事業（科研費）｜日本学術振興会"
                         :page/must-contain "公募情報"}
                        jsps-missing))

      ;; 14. THE DANGLING STUB. 200 OK, and its refresh target is a 404.
      ;;     Declared as resolving, the check must catch it -- this is the
      ;;     failure no HTTP-level check can see.
      (want "dangling stub declared as resolving -> :stub-destination-changed"
            :stub-destination-changed
            (check-stub {:stub/url (str "https://" mext-host "/a_menu/koutou/ninka/index.htm")
                         :stub/refresh-target "main3_a3.htm"
                         :stub/resolves-to (str "https://" mext-host
                                                "/a_menu/koutou/ninka/main3_a3.htm")
                         :stub/target-status 200
                         :stub/encoding "shift_jis"}))

      ;; 15. ...and the working stub, declared correctly, must pass. Without
      ;;     this, test 14 also passes against a check that reports every stub
      ;;     broken -- and the two stubs are byte-identical in size, title and
      ;;     status, so nothing else separates them.
      (want "working stub declared correctly -> :ok" :ok
            (check-stub {:stub/url (str "https://" mext-host "/a_menu/shinkou/hojyo/index.htm")
                         :stub/refresh-target "main5_a5.htm"
                         :stub/resolves-to (str "https://" mext-host
                                                "/a_menu/shinkou/hojyo/main5_a5.htm")
                         :stub/target-status 200
                         :stub/encoding "shift_jis"}))

      ;; 16. A stub whose refresh target is misrecorded must be caught before
      ;;     the destination is even fetched -- otherwise a register could
      ;;     record the right destination status for the wrong destination.
      (want "stub with a misrecorded target -> :stub-target-changed" :stub-target-changed
            (check-stub {:stub/url (str "https://" mext-host "/a_menu/shinkou/hojyo/index.htm")
                         :stub/refresh-target "main9_z9.htm"
                         :stub/resolves-to (str "https://" mext-host
                                                "/a_menu/shinkou/hojyo/main9_z9.htm")
                         :stub/target-status 200
                         :stub/encoding "shift_jis"}))

      ;; 17. A real UTF-8 page checked as a stub must report that its encoding
      ;;     no longer matches -- the direction that would let a stub quietly
      ;;     become a page without anyone noticing.
      (want "utf-8 page checked as a stub -> :stub-encoding-changed" :stub-encoding-changed
            (check-stub {:stub/url (str "https://" mext-host "/a_menu/shinkou/hojyo/main5_a5.htm")
                         :stub/refresh-target "x.htm"
                         :stub/resolves-to (str "https://" mext-host "/a_menu/shinkou/hojyo/x.htm")
                         :stub/target-status 200
                         :stub/encoding "shift_jis"}))

      ;; 18. A via-path pointed at the wrong destination must be caught.
      (want "via-path landing elsewhere -> :redirect-changed" :redirect-changed
            (check-redirect {:page/via "http://www.jsps.go.jp/j-grantsinaid/index.html"
                             :page/via-lands-at "https://example.invalid/wrong"
                             :page/redirects? true}))

      ;; 19. ...and a via-path landing where recorded must PASS. Without this,
      ;;     18 also passes against a verifier that reports :redirect-changed
      ;;     unconditionally -- which is what a relative-Location comparison
      ;;     against an absolute URL does, silently, on every working redirect.
      (want "via-path landing where recorded -> :ok" :ok
            (check-redirect {:page/via "http://www.jsps.go.jp/j-grantsinaid/index.html"
                             :page/via-lands-at "https://www.jsps.go.jp/j-grantsinaid/index.html"
                             :page/redirects? true}))

      ;; 20. And the trap that :page/via-lands-at exists to avoid: asserting
      ;;     the via lands on the directory URL this register cites. It does
      ;;     not -- the 301 preserves the path. If this ever returns :ok the
      ;;     host has started rewriting the path and the register's separate
      ;;     landing field should be re-measured.
      (want "via asserted against the cited URL instead -> :redirect-changed" :redirect-changed
            (check-redirect {:page/via "http://www.jsps.go.jp/j-grantsinaid/index.html"
                             :page/url "https://www.jsps.go.jp/j-grantsinaid/"
                             :page/redirects? true}))])))

;; ── main ───────────────────────────────────────────────────────────────────

(defn- refuse! [msg]
  (println)
  (println "REFUSED —" msg)
  (println "  exit 2: this run could not answer. That is not a pass.")
  (js/process.exit 2))

(defn- read-register
  "A register that will not parse is not a register that says nothing -- it is
   a run that could not ask. Exit 2, not an uncaught throw, because an
   uncaught throw exits 1, and 1 is reserved for a claim about the world."
  []
  (let [text (try (fs/readFileSync "facts.edn" "utf8")
                  (catch :default e (refuse! (str "facts.edn could not be read — " e))))
        parsed (try (edn/read-string text)
                    (catch :default e
                      (refuse! (str "facts.edn did not parse — " e
                                    ". The register is unreadable; nothing below ran."))))]
    (when-not (vector? parsed)
      (refuse! "facts.edn did not read as a vector of entity maps"))
    parsed))

(def ^:private refuse-reasons
  #{:unreachable :undecodable :unparseable :repeal-unreadable :needle-on-404})

(defn- verdict [reason]
  (cond (= :ok reason) "  PASS  "
        (refuse-reasons reason) "  REFUSE"
        :else "  FAIL  "))

(defn -main [& _argv]
  (let [sources (read-register)
        hosts (filterv :host/name sources)
        by-name (into {} (map (juxt :host/name identity)) hosts)
        api-host (first (filter #(= :statute-api (:host/kind %)) hosts))
        page-hosts (filterv #(= :page (:host/kind %)) hosts)
        statutes (filterv #(= :statute-api (:source/verify %)) sources)
        pages (filterv #(= :page (:source/verify %)) sources)
        stubs (filterv #(= :meta-refresh-stub (:source/verify %)) sources)]

    (println "── facts.edn — regulatory source register for JPN-MEXT")
    (println)
    (println (str "REGISTERED\t" (count statutes) " statutes\t" (count pages)
                  " pages\t" (count stubs) " stubs\t" (count hosts) " hosts"))

    (when (nil? api-host)
      (refuse! "facts.edn declares no :statute-api host; the statute checks are written against one"))
    (when (< (count page-hosts) 2)
      (refuse! (str "facts.edn declares " (count page-hosts)
                    " page host(s). This register spans the ministry and JSPS, and each "
                    "page's needle must be tested against its own host's 404 body.")))
    (when (or (zero? (count statutes)) (zero? (count pages)) (zero? (count stubs)))
      (refuse! "nothing to check in one of the three entry kinds. An empty register is not a clean register."))
    (doseq [p pages]
      (when-not (by-name (:page/host p))
        (refuse! (str (:source/id p) " names host " (pr-str (:page/host p))
                      " which is not declared in the register"))))

    (-> (js/Promise.all (clj->js (mapv measure-page-host page-hosts)))
        (.then
         (fn [ms]
           (let [measured (zipmap (map :host/name page-hosts) (js->clj ms))]
             (println)
             (println "── page hosts (measured now, not read off the register)")
             (doseq [h page-hosts]
               (let [m (measured (:host/name h))]
                 (println "  " (:host/name h)
                          (if (:refuse m)
                            (str "REFUSE — " (:refuse m))
                            (str "404 discriminates — " (:missing-status m) " "
                                 (pr-str (:missing-title m)) ", "
                                 (count (:missing-text m)) " chars of text")))))
             (when-let [r (some :refuse (vals measured))] (refuse! r))

             (-> (measure-extension-collision (by-name "www.mext.go.jp"))
                 (.then
                  (fn [coll]
                    (println)
                    (println "── extension collision (re-proved, because the title checks depend on it)")
                    (println "  " (cond (:refuse coll) (str "REFUSE — " (:refuse coll))
                                        (:skip coll) "not declared"
                                        :else (str ".htm and .html at one page id are still two documents:")))
                    (when (:collides coll)
                      (println "     .htm  " (pr-str (:htm-title coll)))
                      (println "     .html " (pr-str (:html-title coll))))
                    (when (:refuse coll) (refuse! (:refuse coll)))

                    (-> (self-tests (:host/api-base api-host)
                                    (:missing-text (measured "www.mext.go.jp"))
                                    "www.mext.go.jp"
                                    (:missing-text (measured "www.jsps.go.jp")))
                        (.then
                         (fn [tests]
                           (let [tests (js->clj tests)]
                             (println)
                             (println "── self-tests (each asserts its REASON, not just a failure)")
                             (doseq [t tests]
                               (println (if (:ok? t) "  ok    " "  BROKEN") (:label t)
                                        (when-not (:ok? t)
                                          (str "— got " (:got t) " (" (:detail t) ")"))))
                             (when-let [bad (seq (remove :ok? tests))]
                               (refuse! (str (count bad) " self-test(s) returned the wrong reason. "
                                             "The checks below cannot be trusted this run.")))

                             ;; sequential, to be a polite client of a government host
                             (-> (reduce
                                  (fn [p e]
                                    (.then p (fn [acc]
                                               (-> (sleep 150)
                                                   (.then #(check-statute e (:host/api-base api-host)))
                                                   (.then (fn [r] (conj acc [e r])))))))
                                  (js/Promise.resolve []) statutes)
                                 (.then
                                  (fn [statute-results]
                                    (-> (reduce
                                         (fn [p e]
                                           (.then p (fn [acc]
                                                      (-> (sleep 150)
                                                          (.then #(check-page e (:missing-text (measured (:page/host e)))))
                                                          (.then (fn [pr]
                                                                   (-> (sleep 150)
                                                                       (.then #(check-redirect e))
                                                                       (.then (fn [rr]
                                                                                (conj acc [e (if (= :ok (:reason pr)) rr pr)]))))))))))
                                         (js/Promise.resolve []) pages)
                                        (.then
                                         (fn [page-results]
                                           (-> (reduce
                                                (fn [p e]
                                                  (.then p (fn [acc]
                                                             (-> (sleep 150)
                                                                 (.then #(check-stub e))
                                                                 (.then (fn [r] (conj acc [e r])))))))
                                                (js/Promise.resolve []) stubs)
                                               (.then
                                                (fn [stub-results]
                                                  (let [all (concat statute-results page-results stub-results)
                                                        refused (filterv #(refuse-reasons (:reason (second %))) all)
                                                        failed (filterv #(not (or (= :ok (:reason (second %)))
                                                                                  (refuse-reasons (:reason (second %))))) all)]
                                                    (println)
                                                    (println "── statutes  (laws.e-gov.go.jp/api/2 — the surface that discriminates)")
                                                    (doseq [[e r] statute-results]
                                                      (println (verdict (:reason r)) (:statute/law-id e)
                                                               (:statute/title e) (str "— " (:detail r))))
                                                    (println)
                                                    (println "── pages  (each needle re-tested against ITS OWN host's live 404)")
                                                    (doseq [[e r] page-results]
                                                      (println (verdict (:reason r)) (name (:source/id e))
                                                               (str "[" (:page/host e) "]") (str "— " (:detail r))))
                                                    (println)
                                                    (println "── meta-refresh stubs  (destination read out of the HTML, then fetched)")
                                                    (doseq [[e r] stub-results]
                                                      (println (verdict (:reason r)) (name (:source/id e))
                                                               (str "— " (:detail r))))
                                                    (println)
                                                    (println (str "CHECKED\t" (count all) " of " (count all) " registered entries"))

                                                    (cond
                                                      (seq refused)
                                                      (refuse! (str (count refused) " entr(ies) could not be answered: "
                                                                    (str/join ", "
                                                                              (map #(str (or (:source/id (first %))
                                                                                             (:statute/law-id (first %)))
                                                                                         " " (name (:reason (second %))))
                                                                                   refused))))

                                                      (seq failed)
                                                      (do (println)
                                                          (println (str "FAILED — " (count failed)
                                                                        " citation(s) no longer agree with the register."))
                                                          (println "  exit 1: the register is wrong about the world. Correct it against the authority.")
                                                          (js/process.exit 1))

                                                      :else
                                                      (do (println)
                                                          (println (str "OK — all " (count all)
                                                                        " entries re-fetched and agreed with the register."))
                                                          (js/process.exit 0))))))))))))))))))))))))))

(apply -main *command-line-args*)
