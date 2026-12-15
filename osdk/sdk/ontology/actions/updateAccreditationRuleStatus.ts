import type {
  ActionDefinition,
  ActionMetadata,
  ActionParam,
  ActionReturnTypeForOptions,
  ApplyActionOptions,
  ApplyBatchActionOptions,
} from '@osdk/client';
import { $osdkMetadata } from '../../OntologyMetadata.js';

export namespace updateAccreditationRuleStatus {
  // Represents the definition of the parameters for the action
  export type ParamsDefinition = {
    createdAt: {
      displayName: 'CreatedAt';
      multiplicity: false;
      nullable: false;
      type: 'timestamp';
    };
    effectiveDate: {
      displayName: 'EffectiveDate';
      multiplicity: false;
      nullable: true;
      type: 'timestamp';
    };
    egressPermitted: {
      displayName: 'EgressPermitted';
      multiplicity: false;
      nullable: false;
      type: 'boolean';
    };
    entityId: {
      displayName: 'EntityId';
      multiplicity: false;
      nullable: false;
      type: 'string';
    };
    executionMode: {
      displayName: 'ExecutionMode';
      multiplicity: false;
      nullable: false;
      type: 'string';
    };
    governanceStatus: {
      displayName: 'GovernanceStatus';
      multiplicity: false;
      nullable: false;
      type: 'string';
    };
    isMandatory: {
      displayName: 'IsMandatory';
      multiplicity: false;
      nullable: true;
      type: 'boolean';
    };
    reviewIntervalMonths: {
      displayName: 'ReviewIntervalMonths';
      multiplicity: false;
      nullable: true;
      type: 'integer';
    };
    ruleCode: {
      displayName: 'RuleCode';
      multiplicity: false;
      nullable: false;
      type: 'string';
    };
    ruleDescriptionEn: {
      displayName: 'RuleDescriptionEn';
      multiplicity: false;
      nullable: false;
      type: 'string';
    };
    ruleDescriptionJa: {
      displayName: 'RuleDescriptionJa';
      multiplicity: false;
      nullable: false;
      type: 'string';
    };
    updatedAt: {
      displayName: 'UpdatedAt';
      multiplicity: false;
      nullable: true;
      type: 'timestamp';
    };
    validationDigest: {
      displayName: 'ValidationDigest';
      multiplicity: false;
      nullable: false;
      type: 'string';
    };
  };

  /**
   * Updates the effective date, review interval, or mandatory flag on an AccreditationRule following a MEXT policy revision.
   */
  export interface Params {
    readonly createdAt: ActionParam.PrimitiveType<'timestamp'>;

    readonly effectiveDate?: ActionParam.PrimitiveType<'timestamp'> | null;

    readonly egressPermitted: ActionParam.PrimitiveType<'boolean'>;

    readonly entityId: ActionParam.PrimitiveType<'string'>;

    readonly executionMode: ActionParam.PrimitiveType<'string'>;

    readonly governanceStatus: ActionParam.PrimitiveType<'string'>;

    readonly isMandatory?: ActionParam.PrimitiveType<'boolean'> | null;

    readonly reviewIntervalMonths?: ActionParam.PrimitiveType<'integer'> | null;

    readonly ruleCode: ActionParam.PrimitiveType<'string'>;

    readonly ruleDescriptionEn: ActionParam.PrimitiveType<'string'>;

    readonly ruleDescriptionJa: ActionParam.PrimitiveType<'string'>;

    readonly updatedAt?: ActionParam.PrimitiveType<'timestamp'> | null;

    readonly validationDigest: ActionParam.PrimitiveType<'string'>;
  }

  // Represents a fqn of the action
  export interface Signatures {
    /**
     * Updates the effective date, review interval, or mandatory flag on an AccreditationRule following a MEXT policy revision.
     */
    applyAction<OP extends ApplyActionOptions>(
      args: updateAccreditationRuleStatus.Params,
      options?: OP,
    ): Promise<ActionReturnTypeForOptions<OP>>;

    batchApplyAction<OP extends ApplyBatchActionOptions>(
      args: ReadonlyArray<updateAccreditationRuleStatus.Params>,
      options?: OP,
    ): Promise<ActionReturnTypeForOptions<OP>>;
  }
}

/**
 * Updates the effective date, review interval, or mandatory flag on an AccreditationRule following a MEXT policy revision.
 *
 * **Note on null values:** _For optional parameters, explicitly providing a null value instead of undefined
 * can change the behavior of the applied action. If prefills are configured, null prevents them
 * from being applied. If a parameter modifies an object's property, null will clear the data from
 * the object, whereas undefined would not modify that property._
 * @param {ActionParam.PrimitiveType<"timestamp">} createdAt
 * @param {ActionParam.PrimitiveType<"timestamp">} [effectiveDate]
 * @param {ActionParam.PrimitiveType<"boolean">} egressPermitted
 * @param {ActionParam.PrimitiveType<"string">} entityId
 * @param {ActionParam.PrimitiveType<"string">} executionMode
 * @param {ActionParam.PrimitiveType<"string">} governanceStatus
 * @param {ActionParam.PrimitiveType<"boolean">} [isMandatory]
 * @param {ActionParam.PrimitiveType<"integer">} [reviewIntervalMonths]
 * @param {ActionParam.PrimitiveType<"string">} ruleCode
 * @param {ActionParam.PrimitiveType<"string">} ruleDescriptionEn
 * @param {ActionParam.PrimitiveType<"string">} ruleDescriptionJa
 * @param {ActionParam.PrimitiveType<"timestamp">} [updatedAt]
 * @param {ActionParam.PrimitiveType<"string">} validationDigest
 */
export interface updateAccreditationRuleStatus extends ActionDefinition<updateAccreditationRuleStatus.Signatures> {
  __DefinitionMetadata?: {
    apiName: 'updateAccreditationRuleStatus';
    description: 'Updates the effective date, review interval, or mandatory flag on an AccreditationRule following a MEXT policy revision.';
    displayName: 'Update Accreditation Rule Status';
    modifiedEntities: {
      AccreditationRule: {
        created: true;
        modified: false;
      };
    };
    parameters: updateAccreditationRuleStatus.ParamsDefinition;
    rid: 'ri.action.update-accreditation-rule-status';
    status: 'ACTIVE';
    type: 'action';
    unsanitizedApiName: 'update-accreditation-rule-status';

    signatures: updateAccreditationRuleStatus.Signatures;
  };
  apiName: 'updateAccreditationRuleStatus';
  type: 'action';
  unsanitizedApiName: 'update-accreditation-rule-status';
  osdkMetadata: typeof $osdkMetadata;
}

export const updateAccreditationRuleStatus: updateAccreditationRuleStatus = {
  apiName: 'updateAccreditationRuleStatus',
  type: 'action',
  unsanitizedApiName: 'update-accreditation-rule-status',
  osdkMetadata: $osdkMetadata,
};
