/** Deprecated compatibility type names; the root is now the same wire contract. */
import type {DocumentFieldMap,DocumentCfrReference,PublicInspectionFieldMap,AgencyFieldMap,TopicFieldMap,DocumentProjection,PublicInspectionProjection,AgencyProjection,AgencyIndexItem,TopicProjection} from "./models";
export type ObservedProjection<M,K extends keyof M=keyof M> = Readonly<Partial<Pick<M,K>>>;
export type ObservedDocumentCfrReference=DocumentCfrReference;
export type ObservedDocumentFieldMap=DocumentFieldMap;
export type ObservedDocumentProjection<K extends keyof DocumentFieldMap=keyof DocumentFieldMap>=DocumentProjection<K>;
export type ObservedPublicInspectionProjection<K extends keyof PublicInspectionFieldMap=keyof PublicInspectionFieldMap>=PublicInspectionProjection<K>;
export type ObservedAgencyProjection<K extends keyof AgencyFieldMap=keyof AgencyFieldMap>=AgencyProjection<K>;
export type ObservedAgencyIndexProjection<K extends keyof AgencyFieldMap=keyof AgencyFieldMap>=AgencyIndexItem<K>;
export type ObservedTopicProjection<K extends keyof TopicFieldMap=keyof TopicFieldMap>=TopicProjection<K>;
