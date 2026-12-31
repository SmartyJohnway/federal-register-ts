import type { PublicInspectionAnalysis, PublicInspectionContext, PublicInspectionReason, PublicInspectionState, Observation } from './types';
import { absent, exactInput, invalid, invalidInput, nonblankString, nonnegative, nullableTimestamp, observe, observedArray, own, plainObject, validDate, valueOf } from './observations';

function copyContext(input: unknown): PublicInspectionContext {
  const c = exactInput(input, ['mode','metadataOnly','requestedDate'], 'context');
  if (c.mode === 'search') {
    if ('requestedDate' in c || ('metadataOnly' in c && c.metadataOnly !== true)) return invalidInput('context');
    return Object.freeze('metadataOnly' in c ? {mode:'search',metadataOnly:true} : {mode:'search'});
  }
  if (c.mode === 'availableOn') {
    if ('metadataOnly' in c || !validDate(c.requestedDate)) return invalidInput('context');
    return Object.freeze({mode:'availableOn',requestedDate:c.requestedDate});
  }
  if (c.mode === 'current' && !('metadataOnly' in c) && !('requestedDate' in c)) return Object.freeze({mode:'current'});
  return invalidInput('context');
}
function message(source: unknown): Observation<string> {
  const m = own(source, 'meta');
  if (m.state === 'absent') return absent();
  if (m.state !== 'present' || !plainObject(m.value)) return invalid();
  return observe(m.value, 'pil_unavailability_message', nonblankString);
}

export function analyzePublicInspection<T>(source: T, context: PublicInspectionContext): PublicInspectionAnalysis<T> {
  const ctx = copyContext(context), metadata = ctx.mode === 'search' && ctx.metadataOnly === true;
  const reportedCount = observe(source, 'count', nonnegative);
  const array = observedArray(source, 'results', undefined, false), retrievedRows = array.observation;
  const regularFilingsUpdatedAt = observe(source, 'regular_filings_updated_at', nullableTimestamp);
  const specialFilingsUpdatedAt = observe(source, 'special_filings_updated_at', nullableTimestamp);
  const unavailabilityMessage = message(source);
  const reasons: PublicInspectionReason[] = [];
  const finish = (state: PublicInspectionState, ...tail: PublicInspectionReason[]): PublicInspectionAnalysis<T> =>
    Object.freeze({schemaVersion:1, source, context:ctx, state, reasons:Object.freeze([...reasons,...tail]),
      reportedCount,retrievedRows,regularFilingsUpdatedAt,specialFilingsUpdatedAt,unavailabilityMessage,completeCoverageEstablished:false});
  if (!plainObject(source)) return finish('UNKNOWN','payload_not_plain_json');
  if (array.limit) reasons.push('limit_exceeded');
  if (reportedCount.state === 'absent') reasons.push('missing_count');
  if (reportedCount.state === 'invalid') reasons.push('malformed_count');
  if (retrievedRows.state === 'invalid' && !array.limit) reasons.push('malformed_results');
  if (unavailabilityMessage.state === 'invalid') reasons.push('malformed_meta_message');
  if (reasons.length) return finish('UNKNOWN');
  const count = valueOf(reportedCount)!, rows = valueOf(retrievedRows);
  if (rows !== undefined && rows > count) reasons.push('rows_exceed_count');
  if (metadata && rows !== undefined) reasons.push('unexpected_metadata_rows');
  if (unavailabilityMessage.state === 'present' && (count > 0 || (rows ?? 0)>0)) reasons.push('provider_message_with_data');
  if (reasons.length) return finish('CONFLICT');
  if (unavailabilityMessage.state === 'present') return finish('UPSTREAM_REPORTED_UNAVAILABLE','explicit_provider_message');
  if (regularFilingsUpdatedAt.state === 'invalid' || specialFilingsUpdatedAt.state === 'invalid') return finish('UNKNOWN','malformed_timestamp');
  if (metadata) return finish('COUNT_ONLY','expected_metadata_only');
  if (ctx.mode !== 'search') {
    if (rows === undefined) return finish('UNKNOWN','missing_results');
    if (rows !== count) return finish('CONFLICT','snapshot_count_mismatch');
    if (typeof valueOf(regularFilingsUpdatedAt) === 'string' || typeof valueOf(specialFilingsUpdatedAt) === 'string')
      return finish('OBSERVED_ISSUE_SNAPSHOT','snapshot_timestamp_observed');
    return rows > 0 ? finish('OBSERVED_ROWS','no_snapshot_timestamp','rows_observed') :
      finish('EMPTY_WITHOUT_SNAPSHOT','no_snapshot_timestamp','empty_without_snapshot');
  }
  if ((rows ?? 0)>0) return finish('OBSERVED_ROWS','rows_observed');
  return count === 0 ? finish('PROVIDER_REPORTED_ZERO','provider_reported_zero') : finish('UNKNOWN','missing_results');
}
