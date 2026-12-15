export const REPO_FULL_NAME = "cloud-itonami/app-itonami-cloud-itonami-iso3166-jpn-mext" as const;
export const ONTOLOGY_RID = "ri.ontology.main.ontology.cloud-itonami-app-itonami-cloud-itonami-iso3166--v1" as const;
export const ONTOLOGY_NAMESPACE = "cloud.itonami.mextresearcheducationcompliance" as const;
export const ONTOLOGY_API_NAME = "cloudItonamiAppItonamiCloudItonamiIso3166JpnMext" as const;
export const ONTOLOGY_DISPLAY_NAME = "MEXT Research & Education Compliance Ontology" as const;
export const ONTOLOGY_SUMMARY = "Ontology for navigating MEXT-administered research-grant eligibility, school-accreditation rules, and public-spend transparency for operators delivering education- or research-adjacent public contract" as const;
export const INTERFACE_API_NAME = "DomainGovernedArtifact" as const;
export const SDK_PACKAGE_NAME = "@itonami/mext-research-education-compliance-osdk/1" as const;
export const GREEN_CROSS_ADR = "ADR-2608130100" as const;
export const CREDENTIAL_CARDS_ADR = "ADR-0093" as const;
export const RESERVED_YATAVERSE_PORT = 8788 as const;

export const EXECUTION_MODES = ["VALIDATE_ONLY", "VALIDATE_AND_EXECUTE"] as const;
export type ExecutionMode = (typeof EXECUTION_MODES)[number];

export const GOVERNANCE_STATUSES = ["admitted", "passed", "recorded", "blocked"] as const;
export type GovernanceStatus = (typeof GOVERNANCE_STATUSES)[number];

export const OBJECT_TYPE_PRIMARY_KEYS = {
  "ResearchGrantProgram": "entityId",
  "OperatorEntity": "entityId",
  "AccreditationRule": "entityId",
  "ComplianceAssessment": "entityId",
  "PublicSpendRecord": "entityId",
  "GovernancePolicy": "entityId"
} as const;
export const ACTION_BINDINGS = {
  "initiate-eligibility-assessment": {
    "objectType": "ComplianceAssessment",
    "primaryKey": "entityId"
  },
  "update-accreditation-rule-status": {
    "objectType": "AccreditationRule",
    "primaryKey": "entityId"
  },
  "record-public-spend-entry": {
    "objectType": "PublicSpendRecord",
    "primaryKey": "entityId"
  },
  "register-operator-entity": {
    "objectType": "OperatorEntity",
    "primaryKey": "entityId"
  },
  "publish-governance-policy": {
    "objectType": "GovernancePolicy",
    "primaryKey": "entityId"
  }
} as const;
export type ActionApiName = keyof typeof ACTION_BINDINGS;
