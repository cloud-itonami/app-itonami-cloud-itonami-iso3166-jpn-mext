;; Prove verify-facts.cljs discriminates, by breaking facts.edn on purpose.
;;
;;   nbb scripts/break-tests.cljs
;;
;; ── WHY THIS EXISTS SEPARATELY FROM THE SELF-TESTS
;;
;; verify-facts.cljs already self-tests its checks, and refuses if any of them
;; returns the wrong reason. That establishes the CHECKS work. It does not
;; establish that the checks are wired to the REGISTER -- a verifier whose
;; self-tests all pass while its main loop reads the wrong field, skips an
;; entry kind, or maps every failure onto one exit code would look exactly
;; like this one from the outside.
;;
;; So each case below breaks one entry in the register as DATA -- reading
;; facts.edn, editing the parsed entity, writing it back -- and asserts three
;; things about the run: the exit code, the reason reported, and that the
;; reason is attached to the entry that was broken.
;;
;; Editing as data rather than by string replacement is deliberate. A textual
;; break can land in a comment, in a docstring, or on a substring of some
;; other entry, and then the red that comes back is a red for the wrong
;; reason -- which reads exactly like a successful demonstration.
;;
;; ── THE CONTROL IS PART OF THE TEST
;;
;; Every case runs against a reduced register (three hosts, one statute, one
;; page, one stub) so that twenty runs are affordable. A reduction can itself
;; break things, so case 0 runs the reduced register UNMODIFIED and requires
;; exit 0. Without it, every later red could be an artefact of the fixture.

(ns break-tests
  (:require ["fs" :as fs]
            ["os" :as os]
            ["path" :as path]
            ["child_process" :as cp]
            [clojure.edn :as edn]
            [clojure.string :as str]))

(def ^:private register (edn/read-string (fs/readFileSync "facts.edn" "utf8")))
(def ^:private verifier (fs/readFileSync "scripts/verify-facts.cljs" "utf8"))

(defn- by-id [id] (first (filter #(= id (:source/id %)) register)))
(def ^:private hosts (filterv :host/name register))

(defn- fixture
  "Three hosts plus one entry of each kind. The verifier's structural floors
   require all three kinds and both page hosts, so a reduction cannot be made
   smaller than this without turning the floors themselves into the finding."
  [statute page stub]
  (vec (concat hosts [statute page stub])))

(defn- run!
  "Write the register into a scratch directory and run the verifier there.
   Returns {:exit :out}. Captured from a file, not a pipe -- $? on a pipeline
   is the last command's status, and a verifier killed by a timeout would
   otherwise be indistinguishable from one that answered."
  [entities]
  (let [dir (fs/mkdtempSync (path/join (os/tmpdir) "mext-break-"))]
    (fs/mkdirSync (path/join dir "scripts"))
    (fs/writeFileSync (path/join dir "facts.edn") (pr-str entities))
    (fs/writeFileSync (path/join dir "scripts/verify-facts.cljs") verifier)
    (let [r (cp/spawnSync "nbb" #js ["scripts/verify-facts.cljs"]
                          #js {:cwd dir :encoding "utf8" :timeout 240000})]
      (fs/rmSync dir #js {:recursive true :force true})
      {:exit (if (nil? (.-status r)) :killed (.-status r))
       :out (str (.-stdout r) (.-stderr r))})))

;; ── the cases ──────────────────────────────────────────────────────────────
;;
;; :expect-exit  1 = a claim about the world, 2 = REFUSED
;; :expect-in    strings that must ALL appear in the output. Always includes
;;               the reason, and where the reason attaches to a specific entry,
;;               that entry's id -- so a run that went red somewhere else does
;;               not count as a demonstration.

(def ^:private statute (by-id :law/school-education))
(def ^:private repealed (by-id :law/tlo-rules-repealed))
(def ^:private mext-page (by-id :page/ninka-system))
(def ^:private collision (by-id :page/extension-collision-control))
(def ^:private jsps-page (by-id :page/jsps-kakenhi))
(def ^:private good-stub (by-id :stub/kakenhi-index))
(def ^:private dead-stub (by-id :stub/ninka-index))

(def ^:private cases
  [{:label "0. CONTROL — the reduced register, unmodified"
    :entities (fixture statute mext-page good-stub)
    :expect-exit 0
    :expect-in ["OK — all"]}

   {:label "1. fabricated law id"
    :entities (fixture (assoc statute :statute/law-id "999AC9999999999")
                       mext-page good-stub)
    :expect-exit 1 :expect-in ["FAIL" "999AC9999999999" "does not resolve"]}

   {:label "2. the repealed control declared live"
    :entities (fixture (assoc repealed :statute/repealed? false) mext-page good-stub)
    :expect-exit 1 :expect-in ["FAIL" "416M60000480001" "repealed" ":statute/repealed? false"]}

   {:label "3. real law id, wrong title"
    :entities (fixture (assoc statute :statute/title "私立学校法") mext-page good-stub)
    :expect-exit 1 :expect-in ["FAIL" "322AC0000000026" "register says"]}

   {:label "4. fabricated page url"
    :entities (fixture statute
                       (assoc mext-page :page/url
                              "https://www.mext.go.jp/a_menu/koutou/ninka/zzz-9f3c2a1b8e.htm")
                       good-stub)
    :expect-exit 1 :expect-in ["FAIL" "ninka-system" "HTTP 404"]}

   {:label "5. needle that is site chrome"
    :entities (fixture statute (assoc mext-page :page/must-contain "文部科学省") good-stub)
    :expect-exit 2 :expect-in ["REFUSED" "ninka-system" "needle-on-404"]}

   {:label "6. needle genuinely absent from a readable page"
    :entities (fixture statute
                       (assoc mext-page :page/must-contain "この文字列はこのページにない9f3c")
                       good-stub)
    :expect-exit 1 :expect-in ["FAIL" "ninka-system" "is not on the page"]}

   {:label "7. stale page title"
    :entities (fixture statute (assoc mext-page :page/title "むかしのタイトル") good-stub)
    :expect-exit 1 :expect-in ["FAIL" "ninka-system" "live title"]}

   ;; THE MEXT-SPECIFIC ONE. Same numeric page id, other extension: a
   ;; different document, at 200, sharing this one's subject keywords. Only
   ;; the exact title separates them, so this must be caught by :title.
   {:label "8. the .html twin of a .htm citation"
    :entities (fixture statute
                       (assoc collision :page/url
                              "https://www.mext.go.jp/a_menu/shinkou/hojyo/1412385_00004.html")
                       good-stub)
    :expect-exit 1 :expect-in ["FAIL" "extension-collision-control" "学術変革領域研究"]}

   ;; THE CENTRAL ONE. A Shift_JIS body cannot be read, and the failure mode
   ;; being guarded against is that this comes back as :needle-missing -- a
   ;; claim that the page changed -- rather than REFUSED.
   {:label "9. a page url pointed at a shift_jis document"
    :entities (fixture statute
                       (assoc mext-page :page/url
                              "https://www.mext.go.jp/a_menu/koutou/ninka/index.htm")
                       good-stub)
    :expect-exit 2 :expect-in ["REFUSED" "ninka-system" "undecodable"]}

   ;; ...and the direction that proves case 9 is not just "refuse everything".
   {:label "10. the dangling stub declared as resolving"
    :entities (fixture statute mext-page (assoc dead-stub :stub/target-status 200))
    :expect-exit 1 :expect-in ["FAIL" "ninka-index" "now answers 404"]}

   {:label "11. stub refresh target misrecorded"
    :entities (fixture statute mext-page (assoc good-stub :stub/refresh-target "main9_z9.htm"))
    :expect-exit 1 :expect-in ["FAIL" "kakenhi-index" "refresh target is now"]}

   {:label "12. stub url pointed at a real utf-8 page"
    :entities (fixture statute mext-page
                       (assoc good-stub :stub/url
                              "https://www.mext.go.jp/a_menu/shinkou/hojyo/main5_a5.htm"))
    :expect-exit 1 :expect-in ["FAIL" "kakenhi-index" "now valid UTF-8"]}

   {:label "13. via-path landing point misrecorded"
    :entities (fixture statute
                       (assoc jsps-page :page/via-lands-at "https://example.invalid/wrong")
                       good-stub)
    :expect-exit 1 :expect-in ["FAIL" "jsps-kakenhi" "now lands at"]}

   ;; ── floors: a run that cannot ask must not answer ──────────────────────

   {:label "14. register reduced to one page host"
    :entities (vec (concat (remove #(= "www.jsps.go.jp" (:host/name %)) hosts)
                           [statute mext-page good-stub]))
    :expect-exit 2 :expect-in ["REFUSED" "page host"]}

   {:label "15. a page naming a host the register does not declare"
    :entities (fixture statute (assoc mext-page :page/host "www.example.invalid") good-stub)
    :expect-exit 2 :expect-in ["REFUSED" "not declared in the register"]}

   {:label "16. no stubs at all"
    :entities (vec (concat hosts [statute mext-page]))
    :expect-exit 2 :expect-in ["REFUSED" "empty register is not a clean register"]}

   {:label "17. no statute-api host"
    :entities (vec (concat (remove #(= :statute-api (:host/kind %)) hosts)
                           [statute mext-page good-stub]))
    :expect-exit 2 :expect-in ["REFUSED" "no :statute-api host"]}

   {:label "18. the missing-page title the checks are written against has changed"
    :entities (vec (concat (map #(if (= "www.mext.go.jp" (:host/name %))
                                   (assoc % :host/missing-title "べつのタイトル") %)
                                hosts)
                           [statute mext-page good-stub]))
    :expect-exit 2 :expect-in ["REFUSED" "missing-page title is now"]}

   {:label "19. the extension collision declared, but pointed at one document twice"
    :entities (vec (concat (map #(if (= "www.mext.go.jp" (:host/name %))
                                   (assoc % :host/extension-collision-html
                                          (:host/extension-collision-htm %)) %)
                                hosts)
                           [statute mext-page good-stub]))
    :expect-exit 2 :expect-in ["REFUSED" "now share the title"]}])

;; ── main ───────────────────────────────────────────────────────────────────

(defn -main [& _]
  (println "── break tests — each breaks ONE entry as data and checks the reason reported")
  (println (str "CASES\t" (count cases)))
  (println)
  (let [results
        (doall
         (for [{:keys [label entities expect-exit expect-in]} cases]
           (let [{:keys [exit out]} (run! entities)
                 missing (remove #(str/includes? out %) expect-in)
                 ok? (and (= exit expect-exit) (empty? missing))]
             (println (if ok? "  ok    " "  BROKEN") label)
             (when-not ok?
               (println "        expected exit" expect-exit "got" exit)
               (when (seq missing)
                 (println "        output did not contain" (pr-str missing)))
               (println "        ---8<---")
               (doseq [l (take-last 14 (str/split-lines out))] (println "        " l))
               (println "        --->8---"))
             ok?)))]
    (println)
    (if (every? true? results)
      (do (println (str "OK — " (count results)
                        " cases: the control is green and every break is reported "
                        "for the reason it was broken."))
          (js/process.exit 0))
      (do (println (str "BROKEN — " (count (remove true? results)) " of " (count results)
                        " cases did not behave as stated."))
          (println "  A break that is not reported, or reported for another reason, means")
          (println "  verify-facts.cljs is not discriminating what this file claims it does.")
          (js/process.exit 1)))))

(apply -main *command-line-args*)
