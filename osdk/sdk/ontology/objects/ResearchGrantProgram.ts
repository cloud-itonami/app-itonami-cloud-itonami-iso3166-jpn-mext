import type { PropertyDef as $PropertyDef } from '@osdk/client';
import { $osdkMetadata } from '../../OntologyMetadata.js';
import type { $ExpectedClientVersion } from '../../OntologyMetadata.js';
import type { OperatorEntity } from './OperatorEntity.js';
import type { AccreditationRule } from './AccreditationRule.js';
import type { ComplianceAssessment } from './ComplianceAssessment.js';
import type { PublicSpendRecord } from './PublicSpendRecord.js';
import type {
  PropertyKeys as $PropertyKeys,
  ObjectTypeDefinition as $ObjectTypeDefinition,
  ObjectMetadata as $ObjectMetadata,
} from '@osdk/client';
import type {
  ObjectSet as $ObjectSet,
  Osdk as $Osdk,
  OsdkObject as $OsdkObject,
  PropertyValueWireToClient as $PropType,
  SingleLinkAccessor as $SingleLinkAccessor,
} from '@osdk/client';

export namespace ResearchGrantProgram {
  export type PropertyKeys =
    | 'createdAt'
    | 'egressPermitted'
    | 'entityId'
    | 'executionMode'
    | 'fiscalYear'
    | 'governanceStatus'
    | 'isActive'
    | 'programCode'
    | 'programNameEn'
    | 'programNameJa'
    | 'totalBudgetYen'
    | 'updatedAt'
    | 'validationDigest';

  export interface Links {
    readonly accreditationRules: AccreditationRule.ObjectSet;
    readonly assessments: $SingleLinkAccessor<ComplianceAssessment>;
    readonly eligibleOperators: $SingleLinkAccessor<OperatorEntity>;
    readonly spendRecords: PublicSpendRecord.ObjectSet;
  }

  export interface Props {
    /**
     *   property status: active
     *
     *   display name: 'CreatedAt'
     */
    readonly createdAt: $PropType['timestamp'] | undefined;
    /**
     *   property status: active
     *
     *   display name: 'EgressPermitted'
     */
    readonly egressPermitted: $PropType['boolean'] | undefined;
    /**
     *   property status: active
     *
     *   display name: 'EntityId'
     */
    readonly entityId: $PropType['string'];
    /**
     *   property status: active
     *
     *   display name: 'ExecutionMode'
     */
    readonly executionMode: $PropType['string'] | undefined;
    /**
     *   property status: active
     *
     *   display name: 'FiscalYear'
     */
    readonly fiscalYear: $PropType['integer'] | undefined;
    /**
     *   property status: active
     *
     *   display name: 'GovernanceStatus'
     */
    readonly governanceStatus: $PropType['string'] | undefined;
    /**
     *   property status: active
     *
     *   display name: 'IsActive'
     */
    readonly isActive: $PropType['boolean'] | undefined;
    /**
     *   property status: active
     *
     *   display name: 'ProgramCode'
     */
    readonly programCode: $PropType['string'] | undefined;
    /**
     *   property status: active
     *
     *   display name: 'ProgramNameEn'
     */
    readonly programNameEn: $PropType['string'] | undefined;
    /**
     *   property status: active
     *
     *   display name: 'ProgramNameJa'
     */
    readonly programNameJa: $PropType['string'] | undefined;
    /**
     *   property status: active
     *
     *   display name: 'TotalBudgetYen'
     */
    readonly totalBudgetYen: $PropType['double'] | undefined;
    /**
     *   property status: active
     *
     *   display name: 'UpdatedAt'
     */
    readonly updatedAt: $PropType['timestamp'] | undefined;
    /**
     *   property status: active
     *
     *   display name: 'ValidationDigest'
     */
    readonly validationDigest: $PropType['string'] | undefined;
  }
  export type StrictProps = Props;

  export interface ObjectSet extends $ObjectSet<ResearchGrantProgram, ResearchGrantProgram.ObjectSet> {}

  export type OsdkInstance<
    OPTIONS extends never | '$rid' = never,
    K extends keyof ResearchGrantProgram.Props = keyof ResearchGrantProgram.Props,
  > = $Osdk.Instance<ResearchGrantProgram, OPTIONS, K>;

  /** @deprecated use OsdkInstance */
  export type OsdkObject<
    OPTIONS extends never | '$rid' = never,
    K extends keyof ResearchGrantProgram.Props = keyof ResearchGrantProgram.Props,
  > = OsdkInstance<OPTIONS, K>;
}

export interface ResearchGrantProgram extends $ObjectTypeDefinition {
  osdkMetadata: typeof $osdkMetadata;
  type: 'object';
  apiName: 'ResearchGrantProgram';
  primaryKeyApiName: 'entityId';
  primaryKeyType: 'string';
  __DefinitionMetadata?: {
    objectSet: ResearchGrantProgram.ObjectSet;
    props: ResearchGrantProgram.Props;
    linksType: ResearchGrantProgram.Links;
    strictProps: ResearchGrantProgram.StrictProps;
    requiredProps: 'entityId';
    apiName: 'ResearchGrantProgram';
    description: 'A MEXT-administered research-grant program such as KAKENHI (科学研究費助成事業) or a related funding instrument.';
    displayName: 'Research Grant Program';
    icon: {
      type: 'blueprint';
      color: '#2D72D2';
      name: 'cube';
    };
    implements: [];
    interfaceMap: {
      DomainGovernedArtifact: {};
    };
    inverseInterfaceMap: {
      DomainGovernedArtifact: {};
    };
    links: {
      accreditationRules: $ObjectMetadata.Link<AccreditationRule, true>;
      assessments: $ObjectMetadata.Link<ComplianceAssessment, false>;
      eligibleOperators: $ObjectMetadata.Link<OperatorEntity, false>;
      spendRecords: $ObjectMetadata.Link<PublicSpendRecord, true>;
    };
    pluralDisplayName: '';
    primaryKeyApiName: 'entityId';
    primaryKeyType: 'string';
    properties: {
      /**
       *   property status: active
       *
       *   display name: 'CreatedAt'
       */
      createdAt: $PropertyDef<'timestamp', 'nullable', 'single'>;
      /**
       *   property status: active
       *
       *   display name: 'EgressPermitted'
       */
      egressPermitted: $PropertyDef<'boolean', 'nullable', 'single'>;
      /**
       *   property status: active
       *
       *   display name: 'EntityId'
       */
      entityId: $PropertyDef<'string', 'non-nullable', 'single'>;
      /**
       *   property status: active
       *
       *   display name: 'ExecutionMode'
       */
      executionMode: $PropertyDef<'string', 'nullable', 'single'>;
      /**
       *   property status: active
       *
       *   display name: 'FiscalYear'
       */
      fiscalYear: $PropertyDef<'integer', 'nullable', 'single'>;
      /**
       *   property status: active
       *
       *   display name: 'GovernanceStatus'
       */
      governanceStatus: $PropertyDef<'string', 'nullable', 'single'>;
      /**
       *   property status: active
       *
       *   display name: 'IsActive'
       */
      isActive: $PropertyDef<'boolean', 'nullable', 'single'>;
      /**
       *   property status: active
       *
       *   display name: 'ProgramCode'
       */
      programCode: $PropertyDef<'string', 'nullable', 'single'>;
      /**
       *   property status: active
       *
       *   display name: 'ProgramNameEn'
       */
      programNameEn: $PropertyDef<'string', 'nullable', 'single'>;
      /**
       *   property status: active
       *
       *   display name: 'ProgramNameJa'
       */
      programNameJa: $PropertyDef<'string', 'nullable', 'single'>;
      /**
       *   property status: active
       *
       *   display name: 'TotalBudgetYen'
       */
      totalBudgetYen: $PropertyDef<'double', 'nullable', 'single'>;
      /**
       *   property status: active
       *
       *   display name: 'UpdatedAt'
       */
      updatedAt: $PropertyDef<'timestamp', 'nullable', 'single'>;
      /**
       *   property status: active
       *
       *   display name: 'ValidationDigest'
       */
      validationDigest: $PropertyDef<'string', 'nullable', 'single'>;
    };
    rid: 'ri.ResearchGrantProgram';
    status: 'ACTIVE';
    titleProperty: 'entityId';
    type: 'object';
    visibility: undefined;
  };
}

export const ResearchGrantProgram = {
  type: 'object',
  apiName: 'ResearchGrantProgram',
  osdkMetadata: $osdkMetadata,
  primaryKeyApiName: 'entityId',
  primaryKeyType: 'string',
  internalDoNotUseMetadata: {
    rid: 'ri.ResearchGrantProgram',
  },
} satisfies ResearchGrantProgram & { internalDoNotUseMetadata: { rid: string } } as ResearchGrantProgram;
