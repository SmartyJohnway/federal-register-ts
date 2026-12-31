// GENERATED from contracts/v2-wire-schema.json. Do not edit by hand.
// Optional upstream properties are not guaranteed present; unknown domains preserved.
export interface AgencyReference {
  readonly raw_name?: string;
  readonly name?: string | null;
  readonly id?: number | null;
  readonly url?: string | null;
  readonly json_url?: string | null;
  readonly parent_id?: number | null;
  readonly slug?: string | null;
}
export interface DocumentCfrReference {
  readonly title?: number | null;
  readonly part?: string | number | null;
  readonly chapter?: string | number | null;
  readonly citation_url?: string | null;
}
export interface DocumentPresidentRef {
  readonly name?: string;
  readonly identifier?: string;
}
export interface PageViewStats {
  readonly count?: number;
  readonly last_updated?: string | null;
}
export interface ImageVariantMetadata {
  readonly content_type?: string | null;
  readonly height?: number | null;
  readonly identifier?: string;
  readonly sha?: string | null;
  readonly size?: number | null;
  readonly url?: string;
  readonly width?: number | null;
}
export interface AgencyLogo {
  readonly thumb_url?: string;
  readonly small_url?: string;
  readonly medium_url?: string;
}
export interface AgencyLetterRef {
  readonly title?: string;
  readonly url?: string;
}
export interface RegulatoryPlanInfo {
  readonly xml_url?: string;
  readonly issue?: string | null;
  readonly title?: string | null;
  readonly priority_category?: string | null;
  readonly html_url?: string;
}
export interface RegulationsGovSupportingDocument {
  readonly title?: string | null;
  readonly document_id?: string;
}
export interface RegulationsGovCommentDocument {
  readonly allow_late_comments?: boolean | null;
  readonly comment_count?: number | null;
  readonly comment_end_date?: string | null;
  readonly comment_start_date?: string | null;
  readonly comment_url?: string | null;
  readonly id?: string;
  readonly regulations_dot_gov_open_for_comment?: boolean | null;
  readonly updated_at?: string | null;
}
export interface RegulatoryPlanRef {
  readonly html_url?: string;
  readonly title?: string | null;
}
export interface RegulationsGovDocket {
  readonly agency_name?: string | number | null;
  readonly id?: string;
  readonly title?: string | null;
  readonly supporting_documents?: ReadonlyArray<RegulationsGovSupportingDocument>;
  readonly supporting_documents_count?: number | null;
  readonly documents?: ReadonlyArray<RegulationsGovCommentDocument>;
}
export interface RegulationsGovInfo {
  readonly document_id?: string;
  readonly comments_count?: number | null;
  readonly agency_id?: string | number | null;
  readonly checked_regulationsdotgov_at?: string;
  readonly docket_id?: string;
  readonly regulation_id_number?: string | null;
  readonly title?: string | null;
  readonly comments_url?: string;
  readonly supporting_documents_count?: number | null;
  readonly supporting_documents?: ReadonlyArray<RegulationsGovSupportingDocument>;
  readonly regulatory_plan?: RegulatoryPlanRef | null;
}
export interface AmendatoryInstructions {
  readonly instructions?: ReadonlyArray<string>;
  readonly count?: number;
}
export interface CfrTopic {
  readonly cfr_title?: number | null;
  readonly cfr_part?: string | number | null;
  readonly cfr_chapter?: string | number | null;
  readonly topics?: ReadonlyArray<string>;
}
export interface RelatedDocument {
  readonly document_number?: string | null;
  readonly relationship_type?: string;
  readonly html_url?: string | null;
  readonly action?: string | null;
  readonly publication_date?: string;
  readonly title?: string;
  readonly docket_number?: string | null;
}
export interface DocumentRecord {
  readonly abstract?: string | null;
  readonly action?: string | null;
  readonly agencies?: ReadonlyArray<AgencyReference>;
  readonly agency_names?: ReadonlyArray<string>;
  readonly amendatory_instructions?: AmendatoryInstructions | null;
  readonly body_html_url?: string | null;
  readonly cfr_references?: ReadonlyArray<DocumentCfrReference>;
  readonly cfr_topics?: ReadonlyArray<CfrTopic> | null;
  readonly citation?: string | null;
  readonly comment_url?: string | null;
  readonly comments_close_on?: string | null;
  readonly correction_of?: string | null;
  readonly corrections?: ReadonlyArray<string>;
  readonly dates?: string | null;
  readonly disposition_notes?: string | null;
  readonly docket_id?: string | ReadonlyArray<string> | null;
  readonly docket_ids?: ReadonlyArray<string>;
  readonly dockets?: ReadonlyArray<RegulationsGovDocket | string> | null;
  readonly document_number?: string | null;
  readonly effective_on?: string | null;
  readonly end_page?: number | null;
  readonly excerpts?: string | null;
  readonly executive_order_notes?: string | null;
  readonly executive_order_number?: string | null;
  readonly explanation?: unknown;
  readonly full_text_xml_url?: string | null;
  readonly html_url?: string | null;
  readonly images?: Readonly<Partial<Record<string, Readonly<Partial<Record<string, string>>>>>> | null;
  readonly images_metadata?: Readonly<Partial<Record<string, Readonly<Partial<Record<string, ImageVariantMetadata>>>>>> | null;
  readonly json_url?: string | null;
  readonly mods_url?: string | null;
  readonly not_received_for_publication?: boolean | null;
  readonly page_length?: number | null;
  readonly page_views?: PageViewStats | null;
  readonly pdf_url?: string | null;
  readonly president?: DocumentPresidentRef | null;
  readonly presidential_document_number?: string | null;
  readonly proclamation_number?: string | null;
  readonly public_inspection_pdf_url?: string | null;
  readonly publication_date?: string | null;
  readonly raw_text_url?: string | null;
  readonly regulation_id_number_info?: Readonly<Partial<Record<string, RegulatoryPlanInfo | null>>> | null;
  readonly regulation_id_numbers?: ReadonlyArray<string>;
  readonly regulations_dot_gov_info?: RegulationsGovInfo | null;
  readonly regulations_dot_gov_url?: string | null;
  readonly related_documents?: Readonly<Partial<Record<string, ReadonlyArray<RelatedDocument>>>> | null;
  readonly significant?: boolean | null;
  readonly signing_date?: string | null;
  readonly start_page?: number | null;
  readonly subtype?: string | null;
  readonly title?: string;
  readonly toc_doc?: string | null;
  readonly toc_subject?: string | null;
  readonly topics?: ReadonlyArray<string>;
  readonly type?: string;
  readonly volume?: number | null;
}
export interface PublicInspectionRecord {
  readonly agencies?: ReadonlyArray<AgencyReference>;
  readonly agency_letters?: ReadonlyArray<AgencyLetterRef>;
  readonly agency_names?: ReadonlyArray<string> | null;
  readonly docket_numbers?: ReadonlyArray<string>;
  readonly document_number?: string;
  readonly editorial_note?: string | null;
  readonly excerpts?: string | null;
  readonly filed_at?: string | null;
  readonly filing_type?: string;
  readonly html_url?: string;
  readonly json_url?: string;
  readonly last_public_inspection_issue?: string | null;
  readonly num_pages?: number | null;
  readonly page_views?: PageViewStats | null;
  readonly pdf_file_name?: string | null;
  readonly pdf_file_size?: number | null;
  readonly pdf_updated_at?: string | null;
  readonly pdf_url?: string;
  readonly publication_date?: string | null;
  readonly raw_text_url?: string;
  readonly subject_1?: string | null;
  readonly subject_2?: string | null;
  readonly subject_3?: string | null;
  readonly title?: string;
  readonly toc_doc?: string;
  readonly toc_subject?: string;
  readonly type?: string | null;
}
export interface AgencyRecord {
  readonly id?: number;
  readonly parent_id?: number | null;
  readonly child_ids?: ReadonlyArray<number>;
  readonly child_slugs?: ReadonlyArray<string>;
  readonly name?: string;
  readonly short_name?: string | null;
  readonly slug?: string;
  readonly url?: string;
  readonly agency_url?: string | null;
  readonly description?: string | null;
  readonly recent_articles_url?: string;
  readonly logo?: AgencyLogo | null;
  readonly json_url?: string;
}
export interface TopicRecord {
  readonly name?: string;
  readonly slug?: string;
  readonly url?: string;
}
export interface SearchMetadata {
  readonly count?: number;
  readonly description?: string;
  readonly is_neural?: boolean;
  readonly total_pages?: number;
  readonly next_page_url?: string | null;
  readonly previous_page_url?: string | null;
}
export interface DocumentSearchEnvelope {
  readonly count?: number;
  readonly description?: string;
  readonly is_neural?: boolean;
  readonly total_pages?: number;
  readonly next_page_url?: string | null;
  readonly previous_page_url?: string | null;
  readonly results?: ReadonlyArray<DocumentRecord>;
}
export interface PISearchEnvelope {
  readonly count?: number;
  readonly description?: string;
  readonly is_neural?: unknown;
  readonly total_pages?: number;
  readonly next_page_url?: string | null;
  readonly previous_page_url?: string | null;
  readonly results?: ReadonlyArray<PublicInspectionRecord>;
}
export interface MultiLookupErrors {
  readonly not_found?: ReadonlyArray<string>;
}
export interface DocumentBatchEnvelope {
  readonly count?: number;
  readonly results?: ReadonlyArray<DocumentRecord>;
  readonly errors?: MultiLookupErrors;
}
export interface PIBatchEnvelope {
  readonly count?: number;
  readonly results?: ReadonlyArray<PublicInspectionRecord>;
  readonly errors?: MultiLookupErrors;
}
export interface PIIssueEnvelope {
  readonly count?: number;
  readonly results?: ReadonlyArray<PublicInspectionRecord>;
  readonly regular_filings_updated_at?: string | null;
  readonly special_filings_updated_at?: string | null;
}
export interface AutocompleteItem {
  readonly document_number?: unknown;
  readonly search_term_completion?: unknown;
  readonly entry_type?: unknown;
}
export interface SearchFilterEntry {
  readonly name?: string;
  readonly label?: string;
  readonly value?: unknown;
}
export interface SearchRefinementSuggestion {
  readonly count?: number;
  readonly search_conditions?: Readonly<Partial<Record<string, unknown>>>;
  readonly search_summary?: string;
}
export interface AgencySearchSuggestion {
  readonly agency_short_name?: string | null;
  readonly agency_slug?: string;
  readonly agency_name?: string;
}
export interface IssueSearchSuggestion {
  readonly date?: string;
}
export interface PublicInspectionSearchSuggestion {
  readonly count?: number;
}
export interface FrCitationSuggestion {
  readonly document_numbers?: ReadonlyArray<string>;
  readonly volume?: string | number;
  readonly page?: string | number;
}
export interface CfrCitationSuggestion {
  readonly title?: string | number;
  readonly part?: string | number | null;
  readonly section?: string | null;
}
export interface DocumentNumberSuggestion {
  readonly document_number?: string | null;
}
export interface ExplanatorySuggestion {
  readonly link_url?: string;
  readonly text?: string;
  readonly citation?: string;
}
export interface DocumentSearchSuggestions {
  readonly explanatory?: ExplanatorySuggestion;
  readonly search_refinement?: SearchRefinementSuggestion;
  readonly agency?: AgencySearchSuggestion;
  readonly issue?: IssueSearchSuggestion;
  readonly public_inspection?: PublicInspectionSearchSuggestion;
  readonly citation?: FrCitationSuggestion;
  readonly cfr?: CfrCitationSuggestion;
  readonly document_number?: DocumentNumberSuggestion;
}
export interface DocumentSearchDetails {
  readonly suggestions?: DocumentSearchSuggestions;
  readonly filters?: Readonly<Partial<Record<string, SearchFilterEntry | ReadonlyArray<SearchFilterEntry>>>>;
}
export interface PublicInspectionSearchDetails {
  readonly suggestions?: Readonly<Partial<Record<string, unknown>>>;
  readonly filters?: Readonly<Partial<Record<string, SearchFilterEntry | ReadonlyArray<SearchFilterEntry>>>>;
}
export interface FacetEntry {
  readonly count?: number;
  readonly name?: string;
}
export type FieldFacetMap = Readonly<Partial<Record<string, FacetEntry>>>;
export interface PublicInspectionIssueDailyCounts {
  readonly last_updated_at?: string | null;
  readonly documents?: number;
  readonly agencies?: number;
}
export interface PublicInspectionIssueDailyBucket {
  readonly special_filings?: PublicInspectionIssueDailyCounts;
  readonly regular_filings?: PublicInspectionIssueDailyCounts;
}
export type PublicInspectionIssueDailyFacetMap = Readonly<Partial<Record<string, PublicInspectionIssueDailyBucket>>>;
export interface PublicInspectionIssueTypeBucket {
  readonly special_filings?: FieldFacetMap;
  readonly regular_filings?: FieldFacetMap;
}
export type PublicInspectionIssueTypeFacetMap = Readonly<Partial<Record<string, PublicInspectionIssueTypeBucket>>>;
export interface TopicCatalogSeeAlsoItem {
  readonly name?: string;
  readonly slug?: string;
}
export interface TopicCatalogItem {
  readonly name?: string;
  readonly slug?: string;
  readonly see_also?: ReadonlyArray<TopicCatalogSeeAlsoItem>;
  readonly cfr_references?: ReadonlyArray<unknown>;
  readonly see?: ReadonlyArray<unknown>;
}
export interface TopicCatalogCountMeta {
  readonly thesaurus?: number;
  readonly ad_hoc?: number;
  readonly total?: number;
}
export interface TopicCatalogMeta {
  readonly count?: TopicCatalogCountMeta;
}
export interface TopicCatalogResults {
  readonly thesaurus?: ReadonlyArray<TopicCatalogItem>;
  readonly ad_hoc?: ReadonlyArray<TopicCatalogItem>;
}
export interface TopicCatalogResponse {
  readonly meta?: TopicCatalogMeta;
  readonly results?: TopicCatalogResults;
}
export interface SectionSummary {
  readonly name?: string;
}
export type SectionMap = Readonly<Partial<Record<string, SectionSummary>>>;
export interface SuggestedSearchDetail {
  readonly description?: string;
  readonly slug?: string;
  readonly search_conditions?: Readonly<Partial<Record<string, unknown>>>;
  readonly section?: string;
  readonly title?: string;
}
export interface SuggestedSearchIndexItem {
  readonly description?: string;
  readonly slug?: string;
  readonly search_conditions?: Readonly<Partial<Record<string, unknown>>>;
  readonly section?: string;
  readonly title?: string;
  readonly documents_in_last_year?: number;
  readonly documents_with_open_comment_periods?: number;
  readonly position?: number | null;
}
export type SuggestedSearchIndexMap = Readonly<Partial<Record<string, ReadonlyArray<SuggestedSearchIndexItem>>>>;
export type HolidayMap = Readonly<Partial<Record<string, string>>>;
export interface EffectiveDateOutcome {
  readonly date?: string;
  readonly delay_reasons?: ReadonlyArray<string>;
}
export type EffectiveDateSchedule = Readonly<Partial<Record<string, EffectiveDateOutcome>>>;
export type EffectiveDateMap = Readonly<Partial<Record<string, EffectiveDateSchedule>>>;
export interface IssueTocDocument {
  readonly subject_1?: string;
  readonly subject_2?: string | null;
  readonly subject_3?: string;
  readonly document_numbers?: ReadonlyArray<string>;
}
export interface IssueTocCategory {
  readonly type?: string;
  readonly documents?: ReadonlyArray<IssueTocDocument>;
}
export interface IssueTocSeeAlso {
  readonly name?: string;
  readonly slug?: string;
}
export interface IssueTocAgency {
  readonly name?: string;
  readonly slug?: string;
  readonly see_also?: ReadonlyArray<IssueTocSeeAlso>;
  readonly document_categories?: ReadonlyArray<IssueTocCategory>;
}
export interface IssueTocMeta {
  readonly publication_date?: string;
}
export interface IssueTocNote {
  readonly title?: unknown;
  readonly text?: unknown;
}
export interface IssueToc {
  readonly agencies?: ReadonlyArray<IssueTocAgency>;
  readonly meta?: IssueTocMeta;
  readonly note?: unknown;
}
export type ImageMetadataMap = Readonly<Partial<Record<string, ImageVariantMetadata>>>;
export interface SiteNotificationWire {
  readonly id?: unknown;
  readonly identifier?: unknown;
  readonly notification_type?: unknown;
  readonly description?: unknown;
  readonly active?: boolean;
}
export interface OpenApiInfo {
  readonly title?: string;
  readonly version?: string;
}
export interface OpenApiServer {
  readonly url?: string;
}
export interface OpenApiComponents {
  readonly schemas?: Readonly<Partial<Record<string, unknown>>>;
}
export interface FederalRegisterOpenApiDocument {
  readonly openapi?: string;
  readonly info?: OpenApiInfo;
  readonly servers?: ReadonlyArray<OpenApiServer>;
  readonly paths?: Readonly<Partial<Record<string, unknown>>>;
  readonly components?: OpenApiComponents;
}
export interface WebClippingFolderRef {
  readonly name?: unknown;
  readonly slug?: unknown;
}
export interface WebClipping {
  readonly document_number?: unknown;
  readonly folder?: unknown;
}
export interface WebFolder {
  readonly name?: string;
  readonly slug?: string;
  readonly doc_count?: number;
  readonly documents?: ReadonlyArray<string>;
  readonly document_types?: ReadonlyArray<string>;
}
export interface WebClippingsResponse {
  readonly clippings?: ReadonlyArray<WebClipping>;
  readonly folders?: ReadonlyArray<WebFolder>;
}
export interface ApiStatusMessageErrorBody {
  readonly status: number;
  readonly message: string;
}
export interface SearchValidationErrorBody {
  readonly errors: Readonly<Partial<Record<string, unknown>>>;
}
export interface AgencyNotFoundErrorBody {
  readonly error: 404;
}
export interface EffectiveDateRangeErrorBody {
  readonly error: string;
}
export interface PublicInspectionIssueConditionErrorBody {
  readonly status: 400;
  readonly error?: string;
  readonly errors?: string;
}
export interface HttpFailureEvidence {
  readonly status: number;
  readonly contentType: string | null;
  readonly bodyKind: "json" | "text" | "empty";
  readonly body: unknown;
  readonly rawText: string | null;
}
export interface TransportAttempt {
  readonly attempt: number;
  readonly status?: number;
  readonly elapsedMs: number;
  readonly retryDelayMs?: number;
  readonly outcome: "response" | "aborted" | "timeout" | "budget" | "transport_failure" | "response_limit";
}
export interface DecodedTextDiagnostic {
  readonly representation: "UTF8_REENCODED_RESPONSE_TEXT";
  readonly utf8Bytes: number;
  readonly codeUnits: number;
  readonly sha256: string | null;
  readonly preview: string;
  readonly truncated: boolean;
  readonly redaction: "STRUCTURAL_ONLY";
}
export interface TransportFailureDetails {
  readonly attempts: ReadonlyArray<TransportAttempt>;
  readonly stopReason: "completed" | "not_retryable" | "attempt_limit" | "budget" | "retry_after_exceeds_cap" | "retry_after_invalid" | "aborted" | "timeout" | "transport_failure" | "response_limit";
  readonly elapsedMs: number;
  readonly headers?: Readonly<Partial<Record<string, string>>>;
  readonly diagnostic?: DecodedTextDiagnostic;
  readonly operationOutcome?: "request_validation" | "upstream_404" | "upstream_http" | "response_anomaly" | "transport_aborted" | "transport_timeout" | "transport_budget" | "response_limit" | "unknown";
}
