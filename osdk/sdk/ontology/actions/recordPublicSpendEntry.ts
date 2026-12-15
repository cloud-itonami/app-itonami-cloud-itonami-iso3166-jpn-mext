import type {
  ActionDefinition,
  ActionMetadata,
  ActionParam,
  ActionReturnTypeForOptions,
  ApplyActionOptions,
  ApplyBatchActionOptions,
} from '@osdk/client';
import { $osdkMetadata } from '../../OntologyMetadata.js';

export namespace recordPublicSpendEntry {
  // Represents the definition of the parameters for the action
  export type ParamsDefinition = {
    amountYen: {
      displayName: 'AmountYen';
      multiplicity: false;
      nullable: false;
      type: 'double';
    };
    auditLedgerRef: {
      displayName: 'AuditLedgerRef';
      multiplicity: false;
      nullable: true;
      type: 'string';
    };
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
    isAudited: {
      displayName: 'IsAudited';
      multiplicity: false;
      nullable: true;
      type: 'boolean';
    };
    programCode: {
      displayName: 'ProgramCode';
      multiplicity: false;
      nullable: true;
      type: 'string';
    };
    recipientEntityId: {
      displayName: 'RecipientEntityId';
      multiplicity: false;
      nullable: false;
      type: 'string';
    };
    spendDate: {
      displayName: 'SpendDate';
      multiplicity: false;
      nullable: false;
      type: 'timestamp';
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
   * Logs a new public expenditure record against a ResearchGrantProgram for audit-ledger transparency.
   */
  export interface Params {
    readonly amountYen: ActionParam.PrimitiveType<'double'>;

    readonly auditLedgerRef?: ActionParam.PrimitiveType<'string'> | null;

    readonly createdAt: ActionParam.PrimitiveType<'timestamp'>;

    readonly egressPermitted: ActionParam.PrimitiveType<'boolean'>;

    readonly entityId: ActionParam.PrimitiveType<'string'>;

    readonly executionMode: ActionParam.PrimitiveType<'string'>;

    readonly governanceStatus: ActionParam.PrimitiveType<'string'>;

    readonly isAudited?: ActionParam.PrimitiveType<'boolean'> | null;

    readonly programCode?: ActionParam.PrimitiveType<'string'> | null;

    readonly recipientEntityId: ActionParam.PrimitiveType<'string'>;

    readonly spendDate: ActionParam.PrimitiveType<'timestamp'>;

    readonly updatedAt?: ActionParam.PrimitiveType<'timestamp'> | null;

    readonly validationDigest: ActionParam.PrimitiveType<'string'>;
  }

  // Represents a fqn of the action
  export interface Signatures {
    /**
     * Logs a new public expenditure record against a ResearchGrantProgram for audit-ledger transparency.
     */
    applyAction<OP extends ApplyActionOptions>(
      args: recordPublicSpendEntry.Params,
      options?: OP,
    ): Promise<ActionReturnTypeForOptions<OP>>;

    batchApplyAction<OP extends ApplyBatchActionOptions>(
      args: ReadonlyArray<recordPublicSpendEntry.Params>,
      options?: OP,
    ): Promise<ActionReturnTypeForOptions<OP>>;
  }
}

/**
 * Logs a new public expenditure record against a ResearchGrantProgram for audit-ledger transparency.
 *
 * **Note on null values:** _For optional parameters, explicitly providing a null value instead of undefined
 * can change the behavior of the applied action. If prefills are configured, null prevents them
 * from being applied. If a parameter modifies an object's property, null will clear the data from
 * the object, whereas undefined would not modify that property._
 * @param {ActionParam.PrimitiveType<"double">} amountYen
 * @param {ActionParam.PrimitiveType<"string">} [auditLedgerRef]
 * @param {ActionParam.PrimitiveType<"timestamp">} createdAt
 * @param {ActionParam.PrimitiveType<"boolean">} egressPermitted
 * @param {ActionParam.PrimitiveType<"string">} entityId
 * @param {ActionParam.PrimitiveType<"string">} executionMode
 * @param {ActionParam.PrimitiveType<"string">} governanceStatus
 * @param {ActionParam.PrimitiveType<"boolean">} [isAudited]
 * @param {ActionParam.PrimitiveType<"string">} [programCode]
 * @param {ActionParam.PrimitiveType<"string">} recipientEntityId
 * @param {ActionParam.PrimitiveType<"timestamp">} spendDate
 * @param {ActionParam.PrimitiveType<"timestamp">} [updatedAt]
 * @param {ActionParam.PrimitiveType<"string">} validationDigest
 */
export interface recordPublicSpendEntry extends ActionDefinition<recordPublicSpendEntry.Signatures> {
  __DefinitionMetadata?: {
    apiName: 'recordPublicSpendEntry';
    description: 'Logs a new public expenditure record against a ResearchGrantProgram for audit-ledger transparency.';
    displayName: 'Record Public Spend Entry';
    modifiedEntities: {
      PublicSpendRecord: {
        created: true;
        modified: false;
      };
    };
    parameters: recordPublicSpendEntry.ParamsDefinition;
    rid: 'ri.action.record-public-spend-entry';
    status: 'ACTIVE';
    type: 'action';
    unsanitizedApiName: 'record-public-spend-entry';

    signatures: recordPublicSpendEntry.Signatures;
  };
  apiName: 'recordPublicSpendEntry';
  type: 'action';
  unsanitizedApiName: 'record-public-spend-entry';
  osdkMetadata: typeof $osdkMetadata;
}

export const recordPublicSpendEntry: recordPublicSpendEntry = {
  apiName: 'recordPublicSpendEntry',
  type: 'action',
  unsanitizedApiName: 'record-public-spend-entry',
  osdkMetadata: $osdkMetadata,
};
