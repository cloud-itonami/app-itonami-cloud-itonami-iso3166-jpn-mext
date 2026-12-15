import type {
  ActionDefinition,
  ActionMetadata,
  ActionParam,
  ActionReturnTypeForOptions,
  ApplyActionOptions,
  ApplyBatchActionOptions,
} from '@osdk/client';
import { $osdkMetadata } from '../../OntologyMetadata.js';

export namespace registerOperatorEntity {
  // Represents the definition of the parameters for the action
  export type ParamsDefinition = {
    annualRevenueYen: {
      displayName: 'AnnualRevenueYen';
      multiplicity: false;
      nullable: true;
      type: 'double';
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
    hasEducationActivity: {
      displayName: 'HasEducationActivity';
      multiplicity: false;
      nullable: true;
      type: 'boolean';
    };
    hasResearchActivity: {
      displayName: 'HasResearchActivity';
      multiplicity: false;
      nullable: true;
      type: 'boolean';
    };
    incorporationDate: {
      displayName: 'IncorporationDate';
      multiplicity: false;
      nullable: false;
      type: 'timestamp';
    };
    iso3166CountryCode: {
      displayName: 'Iso3166CountryCode';
      multiplicity: false;
      nullable: false;
      type: 'string';
    };
    legalForm: {
      displayName: 'LegalForm';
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
   * Registers a new incorporated operator into the compliance ontology with legal form, incorporation date, and activity flags.
   */
  export interface Params {
    readonly annualRevenueYen?: ActionParam.PrimitiveType<'double'> | null;

    readonly createdAt: ActionParam.PrimitiveType<'timestamp'>;

    readonly egressPermitted: ActionParam.PrimitiveType<'boolean'>;

    readonly entityId: ActionParam.PrimitiveType<'string'>;

    readonly executionMode: ActionParam.PrimitiveType<'string'>;

    readonly governanceStatus: ActionParam.PrimitiveType<'string'>;

    readonly hasEducationActivity?: ActionParam.PrimitiveType<'boolean'> | null;

    readonly hasResearchActivity?: ActionParam.PrimitiveType<'boolean'> | null;

    readonly incorporationDate: ActionParam.PrimitiveType<'timestamp'>;

    readonly iso3166CountryCode: ActionParam.PrimitiveType<'string'>;

    readonly legalForm: ActionParam.PrimitiveType<'string'>;

    readonly updatedAt?: ActionParam.PrimitiveType<'timestamp'> | null;

    readonly validationDigest: ActionParam.PrimitiveType<'string'>;
  }

  // Represents a fqn of the action
  export interface Signatures {
    /**
     * Registers a new incorporated operator into the compliance ontology with legal form, incorporation date, and activity flags.
     */
    applyAction<OP extends ApplyActionOptions>(
      args: registerOperatorEntity.Params,
      options?: OP,
    ): Promise<ActionReturnTypeForOptions<OP>>;

    batchApplyAction<OP extends ApplyBatchActionOptions>(
      args: ReadonlyArray<registerOperatorEntity.Params>,
      options?: OP,
    ): Promise<ActionReturnTypeForOptions<OP>>;
  }
}

/**
 * Registers a new incorporated operator into the compliance ontology with legal form, incorporation date, and activity flags.
 *
 * **Note on null values:** _For optional parameters, explicitly providing a null value instead of undefined
 * can change the behavior of the applied action. If prefills are configured, null prevents them
 * from being applied. If a parameter modifies an object's property, null will clear the data from
 * the object, whereas undefined would not modify that property._
 * @param {ActionParam.PrimitiveType<"double">} [annualRevenueYen]
 * @param {ActionParam.PrimitiveType<"timestamp">} createdAt
 * @param {ActionParam.PrimitiveType<"boolean">} egressPermitted
 * @param {ActionParam.PrimitiveType<"string">} entityId
 * @param {ActionParam.PrimitiveType<"string">} executionMode
 * @param {ActionParam.PrimitiveType<"string">} governanceStatus
 * @param {ActionParam.PrimitiveType<"boolean">} [hasEducationActivity]
 * @param {ActionParam.PrimitiveType<"boolean">} [hasResearchActivity]
 * @param {ActionParam.PrimitiveType<"timestamp">} incorporationDate
 * @param {ActionParam.PrimitiveType<"string">} iso3166CountryCode
 * @param {ActionParam.PrimitiveType<"string">} legalForm
 * @param {ActionParam.PrimitiveType<"timestamp">} [updatedAt]
 * @param {ActionParam.PrimitiveType<"string">} validationDigest
 */
export interface registerOperatorEntity extends ActionDefinition<registerOperatorEntity.Signatures> {
  __DefinitionMetadata?: {
    apiName: 'registerOperatorEntity';
    description: 'Registers a new incorporated operator into the compliance ontology with legal form, incorporation date, and activity flags.';
    displayName: 'Register Operator Entity';
    modifiedEntities: {
      OperatorEntity: {
        created: true;
        modified: false;
      };
    };
    parameters: registerOperatorEntity.ParamsDefinition;
    rid: 'ri.action.register-operator-entity';
    status: 'ACTIVE';
    type: 'action';
    unsanitizedApiName: 'register-operator-entity';

    signatures: registerOperatorEntity.Signatures;
  };
  apiName: 'registerOperatorEntity';
  type: 'action';
  unsanitizedApiName: 'register-operator-entity';
  osdkMetadata: typeof $osdkMetadata;
}

export const registerOperatorEntity: registerOperatorEntity = {
  apiName: 'registerOperatorEntity',
  type: 'action',
  unsanitizedApiName: 'register-operator-entity',
  osdkMetadata: $osdkMetadata,
};
