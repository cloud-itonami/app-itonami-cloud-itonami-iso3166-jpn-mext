# cloud-itonami-iso3166-jpn-mext

Open ISO 3166 Agency Blueprint for **JPN-MEXT**: Ministry of Education, Culture, Sports, Science and Technology
(文部科学省, MEXT) — a Japan-agency-level LEAF under
the `cloud-itonami-iso3166-jpn` country-level coordinator.

This repository designs a forkable OSS business for an independent
compliance consultant: an already-incorporated operator (typically one
already using `cloud-itonami-iso3166-jpn` for general Japan market entry)
gets a Compliance Advisor + independent **Research & Education Compliance Governor** to
navigate eligibility and reporting requirements for MEXT-administered research grants (科学研究費助成事業/科研費 and related programs), and school or institutional accreditation rules for an operator delivering an education- or research-adjacent public contract.

This is the final repo in the Japan agency-level sweep started by
ADR-2607040100 — with this blueprint published, all 19/19 Japan central-
government bodies in `kotoba-lang/iso3166` are `:maturity :blueprint`.

## No robotics premise — digital/data service exemption

Agency-specific compliance navigation is a pure data/software service with
no physical-domain work — the same exemption class as `cloud-itonami-6310`
and `cloud-itonami-gtin-*`. `blueprint.edn` sets
`:itonami.blueprint/robotics false` and `:required-technologies` lists only
real capabilities (`:identity`, `:forms`, `:dmn`, `:bpmn`, `:audit-ledger`),
no `:robotics`.

## Core Contract

```text
operator intake + prior filing/compliance history
        |
        v
Compliance Advisor -> Research & Education Compliance Governor -> compliance draft, or human sign-off
        |
        v
gated filing / registration / compliance-program submission + audit ledger
```

No automated proposal can submit a filing or registration the governor
refuses, suppress a compliance record, or claim a legal conclusion the
governor has not cleared. `:filing/submit` is never in any phase's `:auto`
set — it always requires human sign-off (mirrors `cloud-itonami-M6910`'s
`filing-submit-never-auto-at-any-phase` invariant).

## What this is NOT

- **Not Ministry of Education, Culture, Sports, Science and Technology (文部科学省) itself, and not the
  government of Japan.** See [`docs/business-model.md`](docs/business-model.md)
  for the boundary with `com-etzhayyim-ooyake`, `matsurigoto`,
  `com-etzhayyim-toritsugi`, `legal-entity.etzhayyim.com`,
  `cloud-itonami-M6910`, and the country-level `cloud-itonami-iso3166-jpn`.
- **Not legal or tax advice.** Every regulatory claim must cite the
  official MEXT source and route final filings to
  Japan-licensed counsel or a registered agent where the law requires
  licensed representation. The set of sources a claim may cite is
  [`facts.edn`](facts.edn) — see below.

## Regulatory source register

[`facts.edn`](facts.edn) is the list of sources this repository is allowed to
cite: 14 statutes at e-Gov, 8 pages across MEXT and JSPS, and 2 meta-refresh
stubs registered as traps rather than citations. A regulation not in this
table has no spec-basis here. Extend the table; never invent an id, a law id,
or a URL.

```bash
kbb --backend sci scripts/verify-facts.cljk    # re-fetch every entry from the live authority
kbb --backend sci scripts/break-tests.cljk     # prove the verifier reports each break for its own reason
```

`verify-facts.cljs` exits **0** when every entry agreed, **1** when the
register is wrong about the world, and **2** when the run could not answer.
The third code is the point: on `www.mext.go.jp` a page served in Shift_JIS
with no charset in the header decodes to replacement characters, every
Japanese needle then fails to match, and the obvious verifier reports that the
page changed. It did not. The page was not read. Those two outcomes must not
produce the same output, so an unreadable body REFUSES rather than fails.

Three things this host does that a citation check has to survive, all measured
2026-08-27 and documented at the top of `facts.edn`:

- **The same numeric page id under `.htm` and `.html` is two different
  documents**, both answering 200, sharing each other's subject keywords.
  Only the exact title separates them.
- **A dead citation answers 200 with a meta refresh**, which is HTML rather
  than HTTP — no `Location`, nothing for a redirect check to follow. Two such
  stubs are byte-identical in size, title, status and encoding; one resolves
  and one has pointed at a 404 for years.
- **Encoding is per-page and the header never says**, so decoding is a
  decision each check makes for itself.

## Capability layer

Resolves via [`kotoba-lang/iso3166`](https://github.com/kotoba-lang/iso3166)
(code `JPN-MEXT`, `:parent "JPN"`, cross-referenced to ooyake's
`gov.jpn.mext`). Required capabilities:

- :identity
- :forms
- :dmn
- :bpmn
- :audit-ledger

See [`docs/business-model.md`](docs/business-model.md) and
[`docs/operator-guide.md`](docs/operator-guide.md).

## License

AGPL-3.0-or-later.
