/** Phase 3A: additive wire-observed projections, distinct from legacy default types.
 * A requested field may be omitted by the provider. Missing is not null.
 * This describes observed payloads; it does not claim validation of unobserved values.
 */
import type { DocumentFieldMap, DocumentCfrReference, AgencyFieldMap, PublicInspectionFieldMap, TopicFieldMap } from './models';

/** Two archived provider samples contain string CFR parts; never coerce them. */
export type ObservedDocumentCfrReference = Omit<DocumentCfrReference, 'part'> & {
  readonly part: number | string | null;
};
export type ObservedDocumentFieldMap = Omit<DocumentFieldMap, 'cfr_references'> & {
  cfr_references: readonly ObservedDocumentCfrReference[];
};

/** The selected tuple controls accessible keys; optionality represents omission. */
export type ObservedProjection<M, K extends keyof M = keyof M> = Readonly<Partial<Pick<M, K>>>;
export type ObservedDocumentProjection<K extends keyof ObservedDocumentFieldMap = keyof ObservedDocumentFieldMap> = ObservedProjection<ObservedDocumentFieldMap, K>;
export type ObservedPublicInspectionProjection<K extends keyof PublicInspectionFieldMap = keyof PublicInspectionFieldMap> = ObservedProjection<PublicInspectionFieldMap, K>;
export type ObservedAgencyProjection<K extends keyof AgencyFieldMap = keyof AgencyFieldMap> = ObservedProjection<AgencyFieldMap, K>;
export type ObservedAgencyIndexProjection<K extends keyof AgencyFieldMap = keyof AgencyFieldMap> = ObservedAgencyProjection<K> & { readonly json_url?: string };
export type ObservedTopicProjection<K extends keyof TopicFieldMap = keyof TopicFieldMap> = ObservedProjection<TopicFieldMap, K>;
