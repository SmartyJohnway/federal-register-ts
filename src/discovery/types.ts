/**
 * Versioned public analysis types; approved T16 declaration contract.
 * Core response and request contracts remain unchanged.
 */
import type { FederalRegisterCitation } from '../request/types';

export type Observation<T> =
  | { readonly state: 'absent' }
  | { readonly state: 'invalid' }
  | { readonly state: 'present'; readonly value: T };

export type PublicInspectionContext =
  | { readonly mode: 'search'; readonly metadataOnly?: true; readonly requestedDate?: never }
  | { readonly mode: 'availableOn'; readonly requestedDate: string; readonly metadataOnly?: never }
  | { readonly mode: 'current'; readonly metadataOnly?: never; readonly requestedDate?: never };

export type PublicInspectionState =
  | 'UPSTREAM_REPORTED_UNAVAILABLE'
  | 'OBSERVED_ISSUE_SNAPSHOT'
  | 'OBSERVED_ROWS'
  | 'EMPTY_WITHOUT_SNAPSHOT'
  | 'PROVIDER_REPORTED_ZERO'
  | 'COUNT_ONLY'
  | 'UNKNOWN'
  | 'CONFLICT';

export type PublicInspectionReason =
  | 'explicit_provider_message' | 'expected_metadata_only'
  | 'snapshot_timestamp_observed' | 'rows_observed'
  | 'empty_without_snapshot' | 'provider_reported_zero'
  | 'limit_exceeded' | 'payload_not_plain_json' | 'malformed_count' | 'malformed_results'
  | 'malformed_meta_message' | 'malformed_timestamp' | 'missing_count'
  | 'missing_results' | 'no_snapshot_timestamp' | 'snapshot_count_mismatch'
  | 'rows_exceed_count' | 'provider_message_with_data' | 'unexpected_metadata_rows';

export interface PublicInspectionAnalysis<T> {
  readonly schemaVersion: 1;
  readonly source: T;
  readonly context: PublicInspectionContext;
  readonly state: PublicInspectionState;
  readonly reasons: readonly PublicInspectionReason[];
  readonly reportedCount: Observation<number>;
  readonly retrievedRows: Observation<number>;
  readonly regularFilingsUpdatedAt: Observation<string | null>;
  readonly specialFilingsUpdatedAt: Observation<string | null>;
  readonly unavailabilityMessage: Observation<string>;
  readonly completeCoverageEstablished: false;
}

export type CitationScope = 'single' | 'batch';
export interface CitationContext { readonly scope: CitationScope }
export type CitationRow<T> = T extends { readonly results?: infer R }
  ? [NonNullable<R>] extends [readonly (infer U)[]] ? U : unknown
  : unknown;
export type CitationRowState = 'STARTING' | 'SPANNING' | 'OUTSIDE_REQUEST' | 'UNKNOWN' | 'CONFLICT';
export interface CitationRowMatch<R> {
  readonly index: number;
  readonly row: R;
  readonly state: CitationRowState;
}
export type CitationOutcomeState = 'MATCHES_OBSERVED' | 'UPSTREAM_REPORTED_NOT_FOUND' | 'EMPTY_UNCONFIRMED' | 'INCOMPLETE' | 'CONFLICT' | 'UNKNOWN';
export type CitationReason =
  | 'matching_page_range' | 'outside_requested_range' | 'missing_or_invalid_page_evidence'
  | 'reversed_range' | 'single_scope_outside_range' | 'limit_exceeded' | 'malformed_envelope'
  | 'missing_count' | 'missing_results' | 'count_mismatch'
  | 'exact_provider_not_found' | 'not_found_with_match' | 'unconfirmed_empty'
  | 'unclassified_rows' | 'batch_without_marker' | 'malformed_not_found_marker';
export interface CitationAnalysis<T> {
  readonly schemaVersion: 1;
  readonly source: T;
  readonly citation: Readonly<FederalRegisterCitation>;
  readonly context: CitationContext;
  readonly state: CitationOutcomeState;
  readonly reasons: readonly CitationReason[];
  readonly reportedCount: Observation<number>;
  readonly retrievedRows: Observation<number>;
  readonly matches: readonly CitationRowMatch<CitationRow<T>>[];
  readonly starting: readonly CitationRowMatch<CitationRow<T>>[];
  readonly spanning: readonly CitationRowMatch<CitationRow<T>>[];
  readonly outside: readonly CitationRowMatch<CitationRow<T>>[];
  readonly unknown: readonly CitationRowMatch<CitationRow<T>>[];
  readonly contradictory: readonly CitationRowMatch<CitationRow<T>>[];
  readonly completeCoverageEstablished: false;
  readonly semanticAbsenceEstablished: false;
}

export interface AgencyCatalogProvenance {
  readonly kind: 'caller-supplied' | 'agencies.list' | 'agencies.suggestions';
  readonly observedAt?: string;
  readonly sourceRef?: string;
}
export interface AgencyCatalogOptions {
  readonly provenance: AgencyCatalogProvenance;
  readonly maxRows?: number;
  readonly maxMatches?: number;
}
export type AgencyMatchKind = 'EXACT_SLUG' | 'EXACT_SHORT_NAME' | 'EXACT_NAME' | 'PREFIX' | 'TOKEN_PREFIX';
export interface AgencyCatalogMatch<R> {
  readonly index: number;
  readonly row: R;
  readonly kind: AgencyMatchKind;
  readonly matchedField: 'slug' | 'short_name' | 'name';
  readonly id: Observation<number>;
}
export interface AgencyCatalogResult<C extends readonly unknown[]> {
  readonly schemaVersion: 1;
  readonly source: C;
  readonly provenance: AgencyCatalogProvenance;
  readonly scanned: number;
  readonly totalMatches: number;
  readonly matches: readonly AgencyCatalogMatch<C[number]>[];
  readonly truncated: boolean;
  readonly unidentifiableRows: number;
  readonly unusableRows: number;
  readonly partiallyUsableRows: number;
  readonly duplicateResponseIds: readonly number[];
  readonly topRankTie: boolean;
  readonly completeCoverageEstablished: false;
}
