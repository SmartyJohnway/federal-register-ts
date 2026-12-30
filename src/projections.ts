/** Optional observed projection facade. Legacy root and client methods are unchanged.
 * Uses the original client's transport and decoders; no additional requests or mutation.
 * Types describe known wire fields, not validated schema. See opt-in validation separately.
 */
import type { FederalRegisterClient } from './core/client';
import type * as Q from './request/types';
import type { SearchResultEnvelope, MultiLookupEnvelope, PublicInspectionIssueDocumentsEnvelope } from './services/models';
import type { ObservedDocumentProjection, ObservedPublicInspectionProjection, ObservedAgencyProjection, ObservedAgencyIndexProjection, ObservedTopicProjection } from './services/observed-models';
export type * from './services/observed-models';

type Selected<P, K> = Omit<P, 'fields'> & { fields?: readonly K[] };
type Keys<K, All> = [K] extends [never] ? All : K;
type Doc<K extends Q.DocumentField> = ObservedDocumentProjection<Keys<K, Q.DocumentField>>;
type PI<K extends Q.PublicInspectionField> = ObservedPublicInspectionProjection<Keys<K, Q.PublicInspectionField>>;
type Agency<K extends Q.AgencyField> = ObservedAgencyProjection<Keys<K, Q.AgencyField>>;
type AgencyIndex<K extends Q.AgencyField> = ObservedAgencyIndexProjection<Keys<K, Q.AgencyField>>;
type Topic<K extends Q.TopicField> = ObservedTopicProjection<Keys<K, Q.TopicField>>;

/** Create an opt-in field-inference view over the 15 field-selecting methods. */
export function observedProjections(client: FederalRegisterClient) {
  return {
    documents: {
      search<K extends Q.DocumentField = Q.DocumentField>(p?: Selected<Q.DocumentSearchParams,K>): Promise<SearchResultEnvelope<Doc<K>>> { return client.documents.search(p); },
      find<K extends Q.DocumentField = Q.DocumentField>(p: Selected<Q.DocumentFindParams,K>): Promise<Doc<K>> { return client.documents.find(p); },
      findMany<K extends Q.DocumentField = Q.DocumentField>(p: Selected<Q.DocumentFindManyParams,K>): Promise<MultiLookupEnvelope<Doc<K>>> { return client.documents.findMany(p); },
      findByCitation<K extends Q.DocumentField = Q.DocumentField>(p: Selected<Q.DocumentCitationFindParams,K>): Promise<MultiLookupEnvelope<Doc<K | 'citation'>>> { return client.documents.findByCitation(p); },
      findManyByCitation<K extends Q.DocumentField = Q.DocumentField>(p: Selected<Q.DocumentCitationFindManyParams,K>): Promise<MultiLookupEnvelope<Doc<K | 'citation'>>> { return client.documents.findManyByCitation(p); },
    },
    publicInspection: {
      search<K extends Q.PublicInspectionField = Q.PublicInspectionField>(p?: Selected<Q.PublicInspectionSearchParams,K>): Promise<SearchResultEnvelope<PI<K>>> { return client.publicInspection.search(p); },
      availableOn<K extends Q.PublicInspectionField = Q.PublicInspectionField>(p: Selected<Q.PublicInspectionAvailableOnParams,K>): Promise<PublicInspectionIssueDocumentsEnvelope<PI<K>>> { return client.publicInspection.availableOn(p); },
      current<K extends Q.PublicInspectionField = Q.PublicInspectionField>(p?: Selected<Q.PublicInspectionCurrentParams,K>): Promise<PublicInspectionIssueDocumentsEnvelope<PI<K>>> { return client.publicInspection.current(p); },
      find<K extends Q.PublicInspectionField = Q.PublicInspectionField>(p: Selected<Q.PublicInspectionFindParams,K>): Promise<PI<K>> { return client.publicInspection.find(p); },
      findMany<K extends Q.PublicInspectionField = Q.PublicInspectionField>(p: Selected<Q.PublicInspectionFindManyParams,K>): Promise<MultiLookupEnvelope<PI<K>>> { return client.publicInspection.findMany(p); },
    },
    agencies: {
      list<K extends Q.AgencyField = Q.AgencyField>(p?: Selected<Q.AgencyListParams,K>): Promise<AgencyIndex<K>[]> { return client.agencies.list(p); },
      find<K extends Q.AgencyField = Q.AgencyField>(p: Selected<Q.AgencyFindParams,K>): Promise<Agency<K>> { return client.agencies.find(p); },
      findMany<K extends Q.AgencyField = Q.AgencyField>(p: Selected<Q.AgencyFindManyParams,K>): Promise<Agency<K>[]> { return client.agencies.findMany(p); },
      suggestions<K extends Q.AgencyField = Q.AgencyField>(p: Selected<Q.AgencySuggestionsParams,K>): Promise<Agency<K>[]> { return client.agencies.suggestions(p); },
    },
    topics: {
      suggestions<K extends Q.TopicField = Q.TopicField>(p: Selected<Q.TopicSuggestionsParams,K>): Promise<readonly Topic<K>[]> { return client.topics.suggestions(p); },
    },
  };
}
