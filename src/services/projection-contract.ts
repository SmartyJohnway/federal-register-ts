// GENERATED from contracts/v2-projection.json; exact per-operation default and field inference.
import type * as Q from "../request/types";
import type * as M from "./models";
export type ProjectionOperation = "documents.search" | "documents.find" | "documents.findMany" | "documents.findByCitation" | "documents.findManyByCitation" | "publicInspection.search" | "publicInspection.availableOn" | "publicInspection.current" | "publicInspection.find" | "publicInspection.findMany" | "agencies.list" | "agencies.find" | "agencies.findMany" | "agencies.suggestions" | "topics.suggestions";
export interface ProjectionParameters {
  "documents.search": Omit<Q.DocumentSearchParams, "fields"> & { readonly fields?: readonly Q.DocumentField[] | undefined };
  "documents.find": Omit<Q.DocumentFindParams, "fields"> & { readonly fields?: readonly Q.DocumentField[] | undefined };
  "documents.findMany": Omit<Q.DocumentFindManyParams, "fields"> & { readonly fields?: readonly Q.DocumentField[] | undefined };
  "documents.findByCitation": Omit<Q.DocumentCitationFindParams, "fields"> & { readonly fields?: readonly Q.DocumentField[] | undefined };
  "documents.findManyByCitation": Omit<Q.DocumentCitationFindManyParams, "fields"> & { readonly fields?: readonly Q.DocumentField[] | undefined };
  "publicInspection.search": Omit<Q.PublicInspectionSearchParams, "fields"> & { readonly fields?: readonly Q.PublicInspectionField[] | undefined };
  "publicInspection.availableOn": Omit<Q.PublicInspectionAvailableOnParams, "fields"> & { readonly fields?: readonly Q.PublicInspectionField[] | undefined };
  "publicInspection.current": Omit<Q.PublicInspectionCurrentParams, "fields"> & { readonly fields?: readonly Q.PublicInspectionField[] | undefined };
  "publicInspection.find": Omit<Q.PublicInspectionFindParams, "fields"> & { readonly fields?: readonly Q.PublicInspectionField[] | undefined };
  "publicInspection.findMany": Omit<Q.PublicInspectionFindManyParams, "fields"> & { readonly fields?: readonly Q.PublicInspectionField[] | undefined };
  "agencies.list": Omit<Q.AgencyListParams, "fields"> & { readonly fields?: readonly Q.AgencyField[] | undefined };
  "agencies.find": Omit<Q.AgencyFindParams, "fields"> & { readonly fields?: readonly Q.AgencyField[] | undefined };
  "agencies.findMany": Omit<Q.AgencyFindManyParams, "fields"> & { readonly fields?: readonly Q.AgencyField[] | undefined };
  "agencies.suggestions": Omit<Q.AgencySuggestionsParams, "fields"> & { readonly fields?: readonly Q.AgencyField[] | undefined };
  "topics.suggestions": Omit<Q.TopicSuggestionsParams, "fields"> & { readonly fields?: readonly Q.TopicField[] | undefined };
}
export interface DefaultFieldKeys {
  "documents.search": "abstract" | "agencies" | "document_number" | "excerpts" | "explanation" | "html_url" | "pdf_url" | "public_inspection_pdf_url" | "publication_date" | "title" | "type";
  "documents.find": "abstract" | "action" | "agencies" | "body_html_url" | "cfr_references" | "citation" | "comment_url" | "comments_close_on" | "correction_of" | "corrections" | "dates" | "disposition_notes" | "docket_ids" | "dockets" | "document_number" | "effective_on" | "end_page" | "executive_order_notes" | "executive_order_number" | "explanation" | "full_text_xml_url" | "html_url" | "images" | "images_metadata" | "json_url" | "mods_url" | "not_received_for_publication" | "page_length" | "page_views" | "pdf_url" | "presidential_document_number" | "proclamation_number" | "public_inspection_pdf_url" | "publication_date" | "raw_text_url" | "regulation_id_number_info" | "regulation_id_numbers" | "regulations_dot_gov_info" | "regulations_dot_gov_url" | "significant" | "signing_date" | "start_page" | "subtype" | "title" | "toc_doc" | "toc_subject" | "topics" | "type" | "volume";
  "documents.findMany": "abstract" | "action" | "agencies" | "body_html_url" | "cfr_references" | "citation" | "comment_url" | "comments_close_on" | "correction_of" | "corrections" | "dates" | "disposition_notes" | "docket_ids" | "dockets" | "document_number" | "effective_on" | "end_page" | "executive_order_notes" | "executive_order_number" | "explanation" | "full_text_xml_url" | "html_url" | "images" | "images_metadata" | "json_url" | "mods_url" | "not_received_for_publication" | "page_length" | "page_views" | "pdf_url" | "presidential_document_number" | "proclamation_number" | "public_inspection_pdf_url" | "publication_date" | "raw_text_url" | "regulation_id_number_info" | "regulation_id_numbers" | "regulations_dot_gov_info" | "regulations_dot_gov_url" | "significant" | "signing_date" | "start_page" | "subtype" | "title" | "toc_doc" | "toc_subject" | "topics" | "type" | "volume";
  "documents.findByCitation": "abstract" | "action" | "agencies" | "body_html_url" | "cfr_references" | "citation" | "comment_url" | "comments_close_on" | "correction_of" | "corrections" | "dates" | "disposition_notes" | "docket_ids" | "dockets" | "document_number" | "effective_on" | "end_page" | "executive_order_notes" | "executive_order_number" | "explanation" | "full_text_xml_url" | "html_url" | "images" | "images_metadata" | "json_url" | "mods_url" | "not_received_for_publication" | "page_length" | "page_views" | "pdf_url" | "presidential_document_number" | "proclamation_number" | "public_inspection_pdf_url" | "publication_date" | "raw_text_url" | "regulation_id_number_info" | "regulation_id_numbers" | "regulations_dot_gov_info" | "regulations_dot_gov_url" | "significant" | "signing_date" | "start_page" | "subtype" | "title" | "toc_doc" | "toc_subject" | "topics" | "type" | "volume";
  "documents.findManyByCitation": "abstract" | "action" | "agencies" | "body_html_url" | "cfr_references" | "citation" | "comment_url" | "comments_close_on" | "correction_of" | "corrections" | "dates" | "disposition_notes" | "docket_ids" | "dockets" | "document_number" | "effective_on" | "end_page" | "executive_order_notes" | "executive_order_number" | "explanation" | "full_text_xml_url" | "html_url" | "images" | "images_metadata" | "json_url" | "mods_url" | "not_received_for_publication" | "page_length" | "page_views" | "pdf_url" | "presidential_document_number" | "proclamation_number" | "public_inspection_pdf_url" | "publication_date" | "raw_text_url" | "regulation_id_number_info" | "regulation_id_numbers" | "regulations_dot_gov_info" | "regulations_dot_gov_url" | "significant" | "signing_date" | "start_page" | "subtype" | "title" | "toc_doc" | "toc_subject" | "topics" | "type" | "volume";
  "publicInspection.search": "agencies" | "agency_letters" | "agency_names" | "docket_numbers" | "document_number" | "editorial_note" | "excerpts" | "filed_at" | "filing_type" | "html_url" | "json_url" | "last_public_inspection_issue" | "num_pages" | "page_views" | "pdf_file_name" | "pdf_file_size" | "pdf_updated_at" | "pdf_url" | "publication_date" | "raw_text_url" | "subject_1" | "subject_2" | "subject_3" | "title" | "toc_doc" | "toc_subject" | "type";
  "publicInspection.availableOn": "agencies" | "agency_letters" | "agency_names" | "docket_numbers" | "document_number" | "editorial_note" | "excerpts" | "filed_at" | "filing_type" | "html_url" | "json_url" | "last_public_inspection_issue" | "num_pages" | "page_views" | "pdf_file_name" | "pdf_file_size" | "pdf_updated_at" | "pdf_url" | "publication_date" | "raw_text_url" | "subject_1" | "subject_2" | "subject_3" | "title" | "toc_doc" | "toc_subject" | "type";
  "publicInspection.current": "agencies" | "agency_letters" | "agency_names" | "docket_numbers" | "document_number" | "editorial_note" | "excerpts" | "filed_at" | "filing_type" | "html_url" | "json_url" | "last_public_inspection_issue" | "num_pages" | "page_views" | "pdf_file_name" | "pdf_file_size" | "pdf_updated_at" | "pdf_url" | "publication_date" | "raw_text_url" | "subject_1" | "subject_2" | "subject_3" | "title" | "toc_doc" | "toc_subject" | "type";
  "publicInspection.find": "agencies" | "agency_letters" | "agency_names" | "docket_numbers" | "document_number" | "editorial_note" | "filed_at" | "filing_type" | "html_url" | "last_public_inspection_issue" | "num_pages" | "page_views" | "pdf_file_name" | "pdf_file_size" | "pdf_updated_at" | "pdf_url" | "publication_date" | "raw_text_url" | "subject_1" | "subject_2" | "subject_3" | "title" | "toc_doc" | "toc_subject" | "type";
  "publicInspection.findMany": "agencies" | "agency_letters" | "agency_names" | "docket_numbers" | "document_number" | "editorial_note" | "filed_at" | "filing_type" | "html_url" | "last_public_inspection_issue" | "num_pages" | "page_views" | "pdf_file_name" | "pdf_file_size" | "pdf_updated_at" | "pdf_url" | "publication_date" | "raw_text_url" | "subject_1" | "subject_2" | "subject_3" | "title" | "toc_doc" | "toc_subject" | "type";
  "agencies.list": "agency_url" | "child_ids" | "child_slugs" | "description" | "id" | "logo" | "name" | "parent_id" | "recent_articles_url" | "short_name" | "slug" | "url";
  "agencies.find": "agency_url" | "child_ids" | "child_slugs" | "description" | "id" | "logo" | "name" | "parent_id" | "recent_articles_url" | "short_name" | "slug" | "url";
  "agencies.findMany": "agency_url" | "child_ids" | "child_slugs" | "description" | "id" | "logo" | "name" | "parent_id" | "recent_articles_url" | "short_name" | "slug" | "url";
  "agencies.suggestions": "agency_url" | "child_ids" | "child_slugs" | "description" | "id" | "logo" | "name" | "parent_id" | "recent_articles_url" | "short_name" | "slug" | "url";
  "topics.suggestions": "name" | "slug" | "url";
}
export interface FieldUniverse {
  "documents.search": Q.DocumentField;
  "documents.find": Q.DocumentField;
  "documents.findMany": Q.DocumentField;
  "documents.findByCitation": Q.DocumentField;
  "documents.findManyByCitation": Q.DocumentField;
  "publicInspection.search": Q.PublicInspectionField;
  "publicInspection.availableOn": Q.PublicInspectionField;
  "publicInspection.current": Q.PublicInspectionField;
  "publicInspection.find": Q.PublicInspectionField;
  "publicInspection.findMany": Q.PublicInspectionField;
  "agencies.list": Q.AgencyField;
  "agencies.find": Q.AgencyField;
  "agencies.findMany": Q.AgencyField;
  "agencies.suggestions": Q.AgencyField;
  "topics.suggestions": Q.TopicField;
}
interface RowModels {
  "documents.search": M.DocumentRecord;
  "documents.find": M.DocumentRecord;
  "documents.findMany": M.DocumentRecord;
  "documents.findByCitation": M.DocumentRecord;
  "documents.findManyByCitation": M.DocumentRecord;
  "publicInspection.search": M.PublicInspectionRecord;
  "publicInspection.availableOn": M.PublicInspectionRecord;
  "publicInspection.current": M.PublicInspectionRecord;
  "publicInspection.find": M.PublicInspectionRecord;
  "publicInspection.findMany": M.PublicInspectionRecord;
  "agencies.list": M.AgencyRecord;
  "agencies.find": M.AgencyRecord;
  "agencies.findMany": M.AgencyRecord;
  "agencies.suggestions": M.AgencyRecord;
  "topics.suggestions": M.TopicRecord;
}
interface AugmentationKeys {
  "documents.search": never;
  "documents.find": never;
  "documents.findMany": never;
  "documents.findByCitation": "citation";
  "documents.findManyByCitation": "citation";
  "publicInspection.search": never;
  "publicInspection.availableOn": never;
  "publicInspection.current": never;
  "publicInspection.find": never;
  "publicInspection.findMany": never;
  "agencies.list": "json_url";
  "agencies.find": never;
  "agencies.findMany": never;
  "agencies.suggestions": never;
  "topics.suggestions": never;
}
type FieldsOf<A> = A extends undefined ? undefined : "fields" extends keyof A ? A["fields" & keyof A] : undefined;
type KeysFor<F,D> = F extends undefined ? D : F extends readonly [] ? D : F extends readonly [unknown,...unknown[]] ? F[number] : F extends readonly unknown[] ? F[number] | D : D;
export type ProjectionKeys<O extends ProjectionOperation,A> = Extract<KeysFor<FieldsOf<A>,DefaultFieldKeys[O]>|AugmentationKeys[O],keyof RowModels[O]>;
export type ProjectedRow<O extends ProjectionOperation,A> = Readonly<Pick<RowModels[O],ProjectionKeys<O,A>>>;
export type Exact<A,P> = A & Record<Exclude<keyof A,keyof P>,never>;
type SearchResult<H,T,A> = Omit<H,"results"> & (A extends {readonly metadataOnly:true} ? {readonly results?:never} : {readonly results?:readonly T[]});
type BatchResult<H,T> = Omit<H,"results"> & {readonly results?:readonly T[]};
type CitationResult<T> = Omit<M.DocumentBatchEnvelope,"results"|"count"> & {readonly count:number;readonly results:readonly T[]};
export interface ProjectionResults<A> {
  "documents.search": SearchResult<M.DocumentSearchEnvelope,ProjectedRow<"documents.search",A>,A>;
  "documents.find": ProjectedRow<"documents.find",A>;
  "documents.findMany": BatchResult<M.DocumentBatchEnvelope,ProjectedRow<"documents.findMany",A>>;
  "documents.findByCitation": CitationResult<ProjectedRow<"documents.findByCitation",A>>;
  "documents.findManyByCitation": CitationResult<ProjectedRow<"documents.findManyByCitation",A>>;
  "publicInspection.search": SearchResult<M.PISearchEnvelope,ProjectedRow<"publicInspection.search",A>,A>;
  "publicInspection.availableOn": BatchResult<M.PIIssueEnvelope,ProjectedRow<"publicInspection.availableOn",A>>;
  "publicInspection.current": BatchResult<M.PIIssueEnvelope,ProjectedRow<"publicInspection.current",A>>;
  "publicInspection.find": ProjectedRow<"publicInspection.find",A>;
  "publicInspection.findMany": BatchResult<M.PIBatchEnvelope,ProjectedRow<"publicInspection.findMany",A>>;
  "agencies.list": readonly ProjectedRow<"agencies.list",A>[];
  "agencies.find": ProjectedRow<"agencies.find",A>;
  "agencies.findMany": readonly ProjectedRow<"agencies.findMany",A>[];
  "agencies.suggestions": readonly ProjectedRow<"agencies.suggestions",A>[];
  "topics.suggestions": readonly ProjectedRow<"topics.suggestions",A>[];
}
export type ProjectionResult<O extends ProjectionOperation,A> = ProjectionResults<A>[O];
