import type {
  ActionDefinition,
  ActionMetadata,
  ActionParam,
  ActionReturnTypeForOptions,
  ApplyActionOptions,
  ApplyBatchActionOptions,
} from '@osdk/client';
import { $osdkMetadata } from '../../OntologyMetadata.js';

export namespace publishGovernancePolicy {
  // Represents the definition of the parameters for the action
  export type ParamsDefinition = {
    createdAt: {
      displayName: 'CreatedAt';
      multiplicity: false;
      nullable: false;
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
    isActive: {
      displayName: 'IsActive';
      multiplicity: false;
      nullable: true;
      type: 'boolean';
    };
    lastUpdated: {
      displayName: 'LastUpdated';
      multiplicity: false;
      nullable: true;
      type: 'timestamp';
    };
    policyCode: {
      displayName: 'PolicyCode';
      multiplicity: false;
      nullable: false;
      type: 'string';
    };
    policyTitleEn: {
      displayName: 'PolicyTitleEn';
      multiplicity: false;
      nullable: false;
      type: 'string';
    };
    policyTitleJa: {
      displayName: 'PolicyTitleJa';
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
    version: {
      displayName: 'Version';
      multiplicity: false;
      nullable: true;
      type: 'string';
    };
  };

  /**
   * Publishes or updates a governance policy version for the Research & Education Compliance Governor role.
   */
  export interface Params {
    readonly createdAt: ActionParam.PrimitiveType<'timestamp'>;

    readonly egressPermitted: ActionParam.PrimitiveType<'boolean'>;

    readonly entityId: ActionParam.PrimitiveType<'string'>;

    readonly executionMode: ActionParam.PrimitiveType<'string'>;

    readonly governanceStatus: ActionParam.PrimitiveType<'string'>;

    readonly isActive?: ActionParam.PrimitiveType<'boolean'> | null;

    readonly lastUpdated?: ActionParam.PrimitiveType<'timestamp'> | null;

    readonly policyCode: ActionParam.PrimitiveType<'string'>;

    readonly policyTitleEn: ActionParam.PrimitiveType<'string'>;

    readonly policyTitleJa: ActionParam.PrimitiveType<'string'>;

    readonly updatedAt?: ActionParam.PrimitiveType<'timestamp'> | null;

    readonly validationDigest: ActionParam.PrimitiveType<'string'>;

    readonly version?: ActionParam.PrimitiveType<'string'> | null;
  }

  // Represents a fqn of the action
  export interface Signatures {
    /**
     * Publishes or updates a governance policy version for the Research & Education Compliance Governor role.
     */
    applyAction<OP extends ApplyActionOptions>(
      args: publishGovernancePolicy.Params,
      options?: OP,
    ): Promise<ActionReturnTypeForOptions<OP>>;

    batchApplyAction<OP extends ApplyBatchActionOptions>(
      args: ReadonlyArray<publishGovernancePolicy.Params>,
      options?: OP,
    ): Promise<ActionReturnTypeForOptions<OP>>;
  }
}

/**
 * Publishes or updates a governance policy version for the Research & Education Compliance Governor role.
 *
 * **Note on null values:** _For optional parameters, explicitly providing a null value instead of undefined
 * can change the behavior of the applied action. If prefills are configured, null prevents them
 * from being applied. If a parameter modifies an object's property, null will clear the data from
 * the object, whereas undefined would not modify that property._
 * @param {ActionParam.PrimitiveType<"timestamp">} createdAt
 * @param {ActionParam.PrimitiveType<"boolean">} egressPermitted
 * @param {ActionParam.PrimitiveType<"string">} entityId
 * @param {ActionParam.PrimitiveType<"string">} executionMode
 * @param {ActionParam.PrimitiveType<"string">} governanceStatus
 * @param {ActionParam.PrimitiveType<"boolean">} [isActive]
 * @param {ActionParam.PrimitiveType<"timestamp">} [lastUpdated]
 * @param {ActionParam.PrimitiveType<"string">} policyCode
 * @param {ActionParam.PrimitiveType<"string">} policyTitleEn
 * @param {ActionParam.PrimitiveType<"string">} policyTitleJa
 * @param {ActionParam.PrimitiveType<"timestamp">} [updatedAt]
 * @param {ActionParam.PrimitiveType<"string">} validationDigest
 * @param {ActionParam.PrimitiveType<"string">} [version]
 */
export interface publishGovernancePolicy extends ActionDefinition<publishGovernancePolicy.Signatures> {
  __DefinitionMetadata?: {
    apiName: 'publishGovernancePolicy';
    description: 'Publishes or updates a governance policy version for the Research & Education Compliance Governor role.';
    displayName: 'Publish Governance Policy';
    modifiedEntities: {
      GovernancePolicy: {
        created: true;
        modified: false;
      };
    };
    parameters: publishGovernancePolicy.ParamsDefinition;
    rid: 'ri.action.publish-governance-policy';
    status: 'ACTIVE';
    type: 'action';
    unsanitizedApiName: 'publish-governance-policy';

    signatures: publishGovernancePolicy.Signatures;
  };
  apiName: 'publishGovernancePolicy';
  type: 'action';
  unsanitizedApiName: 'publish-governance-policy';
  osdkMetadata: typeof $osdkMetadata;
}

export const publishGovernancePolicy: publishGovernancePolicy = {
  apiName: 'publishGovernancePolicy',
  type: 'action',
  unsanitizedApiName: 'publish-governance-policy',
  osdkMetadata: $osdkMetadata,
};
