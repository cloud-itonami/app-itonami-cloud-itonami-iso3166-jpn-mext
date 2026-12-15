import {
  defineCreateObjectAction,
  defineInterface,
  defineLink,
  defineObject,
  defineSharedPropertyType,
} from "@osdk/maker";

const str = () => ({ type: "string" as const });
const int = () => ({ type: "integer" as const });
const dbl = () => ({ type: "double" as const });
const bool = () => ({ type: "boolean" as const });
const ts = () => ({ type: "timestamp" as const });

const oneOf = (values: readonly string[]) => ({
  type: "oneOf" as const,
  oneOf: values.map((value) => ({
    label: value,
    value: { type: "string" as const, string: value },
  })),
});

const reqStr = () => ({ customParameterType: "string" as const, required: true });
const reqInt = () => ({ customParameterType: "integer" as const, required: true });
const reqDbl = () => ({ customParameterType: "double" as const, required: true });
const reqBool = () => ({ customParameterType: "boolean" as const, required: true });
const reqTs = () => ({ customParameterType: "timestamp" as const, required: true });
const reqChoice = (values: readonly string[]) => ({
  customParameterType: "string" as const,
  required: true,
  allowedValues: oneOf(values),
});

export const sptValidationDigest = defineSharedPropertyType({
  apiName: "validationDigest",
  displayName: "Validation Digest",
  type: "string",
  description: "SHA-256 digest binding VALIDATE_ONLY admission to VALIDATE_AND_EXECUTE.",
});
export const sptExecutionMode = defineSharedPropertyType({
  apiName: "executionMode",
  displayName: "Execution Mode",
  type: "string",
  description: "Palantir OSDK governed execution mode.",
});
export const sptEgressPermitted = defineSharedPropertyType({
  apiName: "egressPermitted",
  displayName: "Egress Permitted",
  type: "boolean",
  description: "Green-Cross ADR-2608130100 egress posture (false by default).",
});
export const sptGovernanceStatus = defineSharedPropertyType({
  apiName: "governanceStatus",
  displayName: "Governance Status",
  type: "string",
  description: "Fail-closed OSDK governance state.",
});

export const domainGovernedArtifact = defineInterface({
  apiName: "DomainGovernedArtifact",
  displayName: "DomainGovernedArtifact",
  description: "Common governed interface for cloud-itonami/app-itonami-cloud-itonami-iso3166-jpn-mext under ADR-2608130100 and ADR-0093.",
  properties: {
    validationDigest: sptValidationDigest,
    executionMode: sptExecutionMode,
    egressPermitted: sptEgressPermitted,
    governanceStatus: sptGovernanceStatus,
  },
});

const interfaceMapping = [
  {
    implements: domainGovernedArtifact,
    propertyMapping: [
      { interfaceProperty: "validationDigest", mapsTo: "validationDigest" },
      { interfaceProperty: "executionMode", mapsTo: "executionMode" },
      { interfaceProperty: "egressPermitted", mapsTo: "egressPermitted" },
      { interfaceProperty: "governanceStatus", mapsTo: "governanceStatus" },
    ],
  },
];

export const objResearchGrantProgram = defineObject({
  apiName: "ResearchGrantProgram",
  displayName: "Research Grant Program",
  pluralDisplayName: "Research Grant Programs",
  description: "A MEXT-administered research-grant program such as KAKENHI (科学研究費助成事業) or a related funding instrument.",
  primaryKeyPropertyApiName: "entityId",
  titlePropertyApiName: "entityId",
  implementsInterfaces: interfaceMapping,
  properties: {
    entityId: str(),
    programCode: str(),
    programNameJa: str(),
    programNameEn: str(),
    fiscalYear: int(),
    totalBudgetYen: dbl(),
    isActive: bool(),
    validationDigest: str(),
    executionMode: str(),
    egressPermitted: bool(),
    governanceStatus: str(),
    createdAt: ts(),
    updatedAt: ts(),
  },
});

export const objOperatorEntity = defineObject({
  apiName: "OperatorEntity",
  displayName: "Operator Entity",
  pluralDisplayName: "Operator Entitys",
  description: "An already-incorporated operator (typically using cloud-itonami-iso3166-jpn for general Japan market entry) seeking MEXT compliance navigation.",
  primaryKeyPropertyApiName: "entityId",
  titlePropertyApiName: "entityId",
  implementsInterfaces: interfaceMapping,
  properties: {
    entityId: str(),
    legalForm: str(),
    incorporationDate: ts(),
    iso3166CountryCode: str(),
    hasResearchActivity: bool(),
    hasEducationActivity: bool(),
    annualRevenueYen: dbl(),
    validationDigest: str(),
    executionMode: str(),
    egressPermitted: bool(),
    governanceStatus: str(),
    createdAt: ts(),
    updatedAt: ts(),
  },
});

export const objAccreditationRule = defineObject({
  apiName: "AccreditationRule",
  displayName: "Accreditation Rule",
  pluralDisplayName: "Accreditation Rules",
  description: "A school or institutional accreditation rule administered by MEXT that governs eligibility for education- or research-adjacent public contracts.",
  primaryKeyPropertyApiName: "entityId",
  titlePropertyApiName: "entityId",
  implementsInterfaces: interfaceMapping,
  properties: {
    entityId: str(),
    ruleCode: str(),
    ruleDescriptionJa: str(),
    ruleDescriptionEn: str(),
    effectiveDate: ts(),
    reviewIntervalMonths: int(),
    isMandatory: bool(),
    validationDigest: str(),
    executionMode: str(),
    egressPermitted: bool(),
    governanceStatus: str(),
    createdAt: ts(),
    updatedAt: ts(),
  },
});

export const objComplianceAssessment = defineObject({
  apiName: "ComplianceAssessment",
  displayName: "Compliance Assessment",
  pluralDisplayName: "Compliance Assessments",
  description: "An assessment record produced by the Research & Education Compliance Governor evaluating an operator's eligibility for a specific grant program or accreditation rule.",
  primaryKeyPropertyApiName: "entityId",
  titlePropertyApiName: "entityId",
  implementsInterfaces: interfaceMapping,
  properties: {
    entityId: str(),
    assessmentDate: ts(),
    overallScore: dbl(),
    findingsCount: int(),
    isEligible: bool(),
    riskLevel: str(),
    reviewerNotes: str(),
    validationDigest: str(),
    executionMode: str(),
    egressPermitted: bool(),
    governanceStatus: str(),
    createdAt: ts(),
    updatedAt: ts(),
  },
});

export const objPublicSpendRecord = defineObject({
  apiName: "PublicSpendRecord",
  displayName: "Public Spend Record",
  pluralDisplayName: "Public Spend Records",
  description: "A record of public expenditure related to MEXT-administered programs, supporting transparency and audit-ledger requirements.",
  primaryKeyPropertyApiName: "entityId",
  titlePropertyApiName: "entityId",
  implementsInterfaces: interfaceMapping,
  properties: {
    entityId: str(),
    spendDate: ts(),
    amountYen: dbl(),
    recipientEntityId: str(),
    programCode: str(),
    isAudited: bool(),
    auditLedgerRef: str(),
    validationDigest: str(),
    executionMode: str(),
    egressPermitted: bool(),
    governanceStatus: str(),
    createdAt: ts(),
    updatedAt: ts(),
  },
});

export const objGovernancePolicy = defineObject({
  apiName: "GovernancePolicy",
  displayName: "Governance Policy",
  pluralDisplayName: "Governance Policys",
  description: "A governance policy document within the MEXT compliance domain defining rules for the Research & Education Compliance Governor role.",
  primaryKeyPropertyApiName: "entityId",
  titlePropertyApiName: "entityId",
  implementsInterfaces: interfaceMapping,
  properties: {
    entityId: str(),
    policyCode: str(),
    policyTitleJa: str(),
    policyTitleEn: str(),
    version: str(),
    lastUpdated: ts(),
    isActive: bool(),
    validationDigest: str(),
    executionMode: str(),
    egressPermitted: bool(),
    governanceStatus: str(),
    createdAt: ts(),
    updatedAt: ts(),
  },
});

export const linkOperatorEligibleForProgram = defineLink({
  apiName: "operatorEligibleForProgram",
  one: {
    object: objOperatorEntity,
    metadata: {
      apiName: "eligiblePrograms",
      displayName: "eligiblePrograms",
      pluralDisplayName: "eligiblePrograms",
      visibility: "NORMAL",
    },
  },
  toMany: {
    object: objResearchGrantProgram,
    metadata: {
      apiName: "eligibleOperators",
      displayName: "eligibleOperators",
      pluralDisplayName: "eligibleOperators",
      visibility: "NORMAL",
    },
  },
  manyForeignKeyProperty: "entityId",
});

export const linkProgramHasAccreditationRule = defineLink({
  apiName: "programHasAccreditationRule",
  one: {
    object: objResearchGrantProgram,
    metadata: {
      apiName: "accreditationRules",
      displayName: "accreditationRules",
      pluralDisplayName: "accreditationRules",
      visibility: "NORMAL",
    },
  },
  toMany: {
    object: objAccreditationRule,
    metadata: {
      apiName: "governingProgram",
      displayName: "governingProgram",
      pluralDisplayName: "governingProgram",
      visibility: "NORMAL",
    },
  },
  manyForeignKeyProperty: "entityId",
});

export const linkOperatorAssessedBy = defineLink({
  apiName: "operatorAssessedBy",
  one: {
    object: objOperatorEntity,
    metadata: {
      apiName: "assessments",
      displayName: "assessments",
      pluralDisplayName: "assessments",
      visibility: "NORMAL",
    },
  },
  toMany: {
    object: objComplianceAssessment,
    metadata: {
      apiName: "assessedOperator",
      displayName: "assessedOperator",
      pluralDisplayName: "assessedOperator",
      visibility: "NORMAL",
    },
  },
  manyForeignKeyProperty: "entityId",
});

export const linkAssessmentCoversProgram = defineLink({
  apiName: "assessmentCoversProgram",
  one: {
    object: objComplianceAssessment,
    metadata: {
      apiName: "coveredPrograms",
      displayName: "coveredPrograms",
      pluralDisplayName: "coveredPrograms",
      visibility: "NORMAL",
    },
  },
  toMany: {
    object: objResearchGrantProgram,
    metadata: {
      apiName: "assessments",
      displayName: "assessments",
      pluralDisplayName: "assessments",
      visibility: "NORMAL",
    },
  },
  manyForeignKeyProperty: "entityId",
});

export const linkProgramHasSpendRecord = defineLink({
  apiName: "programHasSpendRecord",
  one: {
    object: objResearchGrantProgram,
    metadata: {
      apiName: "spendRecords",
      displayName: "spendRecords",
      pluralDisplayName: "spendRecords",
      visibility: "NORMAL",
    },
  },
  toMany: {
    object: objPublicSpendRecord,
    metadata: {
      apiName: "associatedProgram",
      displayName: "associatedProgram",
      pluralDisplayName: "associatedProgram",
      visibility: "NORMAL",
    },
  },
  manyForeignKeyProperty: "entityId",
});

export const actionInitiateEligibilityAssessment = defineCreateObjectAction({
  objectType: objComplianceAssessment,
  apiName: "initiate-eligibility-assessment",
  displayName: "Initiate Eligibility Assessment",
  description: "Creates a new ComplianceAssessment record for an OperatorEntity against a ResearchGrantProgram, triggering the Research & Education Compliance Governor evaluation workflow.",
  status: "active",
  parameterConfiguration: {
    entityId: reqStr(),
    assessmentDate: reqTs(),
    overallScore: reqDbl(),
    findingsCount: reqInt(),
    egressPermitted: reqBool(),
    executionMode: reqChoice(["VALIDATE_ONLY", "VALIDATE_AND_EXECUTE"]),
    validationDigest: reqStr(),
    governanceStatus: reqChoice(["admitted", "passed", "recorded", "blocked"]),
    createdAt: reqTs(),
  },
});

export const actionUpdateAccreditationRuleStatus = defineCreateObjectAction({
  objectType: objAccreditationRule,
  apiName: "update-accreditation-rule-status",
  displayName: "Update Accreditation Rule Status",
  description: "Updates the effective date, review interval, or mandatory flag on an AccreditationRule following a MEXT policy revision.",
  status: "active",
  parameterConfiguration: {
    entityId: reqStr(),
    ruleCode: reqStr(),
    ruleDescriptionJa: reqStr(),
    ruleDescriptionEn: reqStr(),
    egressPermitted: reqBool(),
    executionMode: reqChoice(["VALIDATE_ONLY", "VALIDATE_AND_EXECUTE"]),
    validationDigest: reqStr(),
    governanceStatus: reqChoice(["admitted", "passed", "recorded", "blocked"]),
    createdAt: reqTs(),
  },
});

export const actionRecordPublicSpendEntry = defineCreateObjectAction({
  objectType: objPublicSpendRecord,
  apiName: "record-public-spend-entry",
  displayName: "Record Public Spend Entry",
  description: "Logs a new public expenditure record against a ResearchGrantProgram for audit-ledger transparency.",
  status: "active",
  parameterConfiguration: {
    entityId: reqStr(),
    spendDate: reqTs(),
    amountYen: reqDbl(),
    recipientEntityId: reqStr(),
    egressPermitted: reqBool(),
    executionMode: reqChoice(["VALIDATE_ONLY", "VALIDATE_AND_EXECUTE"]),
    validationDigest: reqStr(),
    governanceStatus: reqChoice(["admitted", "passed", "recorded", "blocked"]),
    createdAt: reqTs(),
  },
});

export const actionRegisterOperatorEntity = defineCreateObjectAction({
  objectType: objOperatorEntity,
  apiName: "register-operator-entity",
  displayName: "Register Operator Entity",
  description: "Registers a new incorporated operator into the compliance ontology with legal form, incorporation date, and activity flags.",
  status: "active",
  parameterConfiguration: {
    entityId: reqStr(),
    legalForm: reqStr(),
    incorporationDate: reqTs(),
    iso3166CountryCode: reqStr(),
    egressPermitted: reqBool(),
    executionMode: reqChoice(["VALIDATE_ONLY", "VALIDATE_AND_EXECUTE"]),
    validationDigest: reqStr(),
    governanceStatus: reqChoice(["admitted", "passed", "recorded", "blocked"]),
    createdAt: reqTs(),
  },
});

export const actionPublishGovernancePolicy = defineCreateObjectAction({
  objectType: objGovernancePolicy,
  apiName: "publish-governance-policy",
  displayName: "Publish Governance Policy",
  description: "Publishes or updates a governance policy version for the Research & Education Compliance Governor role.",
  status: "active",
  parameterConfiguration: {
    entityId: reqStr(),
    policyCode: reqStr(),
    policyTitleJa: reqStr(),
    policyTitleEn: reqStr(),
    egressPermitted: reqBool(),
    executionMode: reqChoice(["VALIDATE_ONLY", "VALIDATE_AND_EXECUTE"]),
    validationDigest: reqStr(),
    governanceStatus: reqChoice(["admitted", "passed", "recorded", "blocked"]),
    createdAt: reqTs(),
  },
});
