# Operator Guide

## First Deployment

1. Confirm the client already uses (or has completed the equivalent of)
   `cloud-itonami-iso3166-jpn` for general Japan market-entry; this repo is
   an agency-specific supplement, not a substitute.
2. Register the client's intake: business type, the specific
   MEXT-regulated activity involved, prior filing/compliance
   history in Japan if any.
3. Run the advisor in read-only mode against Ministry of Education, Culture, Sports, Science and Technology's
   (文部科学省) published guidance.
4. Compare the checklist against the client's current documentation.
5. Enable gated filing/compliance-draft assistance once the
   Research & Education Compliance Governor contract is trusted; actual submission always
   requires human sign-off.

## Minimum Production Controls

- client-owned data store for compliance documents
- clear provenance (official MEXT source citation) for every
  requirement surfaced — the citable set is [`../facts.edn`](../facts.edn),
  re-fetched from the live authority by `kbb --backend sci scripts/verify-facts.cljk`. A
  requirement whose source is not in that register has no provenance here,
  and a green run of the verifier is the evidence that the ones in it still
  resolve. Read the register's header before adding an entry: on
  `www.mext.go.jp` a dead citation answers 200, and the same page id under
  `.htm` and `.html` is two different documents
- approval workflow for any filing, registration, or compliance-program
  submission
- named referral relationship with Japan-licensed counsel or a registered
  agent for anything beyond checklist/draft assistance
- monthly audit export

## Certification

Certified operators must prove data provenance, audit traceability, that
automated actions cannot bypass the Research & Education Compliance Governor, and a working
referral relationship with Japan-licensed counsel or a registered agent for
whatever licensed representation Japanese law requires for actual
MEXT filings.
