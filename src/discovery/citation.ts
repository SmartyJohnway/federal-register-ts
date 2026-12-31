import type { FederalRegisterCitation } from '../request/types';
import type { CitationAnalysis, CitationContext, CitationOutcomeState, CitationReason, CitationRow, CitationRowMatch, CitationRowState } from './types';
import { exactInput, inspectArray, invalidInput, MAX_ROWS, nonnegative, observe, observedArray, own, plainObject, positive, valueOf } from './observations';

export function parseFrCitation(input: string): FederalRegisterCitation {
  if (typeof input !== 'string' || input.length > 128) return invalidInput('citation');
  const m = /^[ \t]*([1-9][0-9]*)[ \t]+[Ff][Rr][ \t]+([1-9][0-9]*)[ \t]*$/.exec(input);
  if (!m || m[0].length !== input.length) return invalidInput('citation');
  const volume = Number(m[1]), page = Number(m[2]);
  if (!positive(volume) || !positive(page)) return invalidInput('citation');
  return Object.freeze({volume,page});
}
function copyCitation(input: unknown): Readonly<FederalRegisterCitation> {
  const a = exactInput(input, ['volume','page'], 'citation');
  if (!positive(a.volume) || !positive(a.page)) return invalidInput('citation');
  return Object.freeze({volume:a.volume,page:a.page});
}
function copyContext(input: unknown): CitationContext {
  const a = exactInput(input, ['scope'], 'context');
  if (a.scope !== 'single' && a.scope !== 'batch') return invalidInput('context');
  return Object.freeze({scope:a.scope});
}
function classifyRow(row: unknown, citation: Readonly<FederalRegisterCitation>, scope: CitationContext['scope']): [CitationRowState,CitationReason] {
  const v = valueOf(observe(row,'volume',positive)), a = valueOf(observe(row,'start_page',positive)), z = valueOf(observe(row,'end_page',positive));
  if (v === undefined || a === undefined || z === undefined) return ['UNKNOWN','missing_or_invalid_page_evidence'];
  if (a > z) return ['CONFLICT','reversed_range'];
  if (v !== citation.volume || citation.page < a || citation.page > z)
    return scope === 'single' ? ['CONFLICT','single_scope_outside_range'] : ['OUTSIDE_REQUEST','outside_requested_range'];
  return [a === citation.page ? 'STARTING' : 'SPANNING','matching_page_range'];
}
function marker(source: unknown, canonical: string): {present:boolean; malformed:boolean; limit:boolean} {
  const e = own(source,'errors');
  if (e.state === 'absent') return {present:false,malformed:false,limit:false};
  if (e.state !== 'present' || !plainObject(e.value)) return {present:false,malformed:true,limit:false};
  const a = own(e.value,'not_found');
  if (a.state === 'absent') return {present:false,malformed:false,limit:false};
  if (a.state !== 'present') return {present:false,malformed:true,limit:false};
  const rows = inspectArray(a.value,MAX_ROWS);
  if (rows.state !== 'present') return {present:false,malformed:true,limit:rows.state==='limit'};
  if (rows.values.some(v=>typeof v !== 'string')) return {present:false,malformed:true,limit:false};
  return {present:rows.values.some(v=>v===canonical),malformed:false,limit:false};
}

export function analyzeCitationMatches<T>(source: T, citation: Readonly<FederalRegisterCitation>, context: CitationContext): CitationAnalysis<T> {
  const q = copyCitation(citation), ctx = copyContext(context);
  const reportedCount = observe(source,'count',nonnegative), a = observedArray(source,'results'), retrievedRows = a.observation;
  const reasons = new Set<CitationReason>();
  const match = marker(source, q.volume+' FR '+q.page);
  const entries: CitationRowMatch<CitationRow<T>>[] = [];
  // Carry the original input row, not a reconstructed value or new promise about its contents.
  for (const [index,row] of (a.values ?? []).entries()) {
    const [state,reason] = classifyRow(row,q,ctx.scope);
    entries.push(Object.freeze({index,row:row as CitationRow<T>,state}));
    reasons.add(reason);
  }
  const bucket = (state: CitationRowState) => Object.freeze(entries.filter(x=>x.state===state));
  const starting=bucket('STARTING'),spanning=bucket('SPANNING'),outside=bucket('OUTSIDE_REQUEST'),unknown=bucket('UNKNOWN'),contradictory=bucket('CONFLICT');
  const finish = (state:CitationOutcomeState,...extra:CitationReason[]): CitationAnalysis<T> => {
    for(const r of extra) reasons.add(r);
    return Object.freeze({schemaVersion:1,source,citation:q,context:ctx,state,reasons:Object.freeze([...reasons]),reportedCount,retrievedRows,
      matches:Object.freeze(entries),starting,spanning,outside,unknown,contradictory,completeCoverageEstablished:false,semanticAbsenceEstablished:false});
  };
  const invalid: CitationReason[]=[];
  if (a.limit || match.limit) invalid.push('limit_exceeded');
  if (!plainObject(source) || reportedCount.state==='invalid' || (retrievedRows.state==='invalid' && !a.limit)) invalid.push('malformed_envelope');
  if (reportedCount.state==='absent') invalid.push('missing_count');
  if (retrievedRows.state==='absent') invalid.push('missing_results');
  if (match.malformed && !match.limit) invalid.push('malformed_not_found_marker');
  if (invalid.length) return finish('UNKNOWN',...invalid);
  const hasMatches=starting.length+spanning.length>0, conflict:CitationReason[]=[];
  if (valueOf(reportedCount)!==valueOf(retrievedRows)) conflict.push('count_mismatch');
  if (contradictory.length) { if (reasons.has('reversed_range')) conflict.push('reversed_range'); if (reasons.has('single_scope_outside_range')) conflict.push('single_scope_outside_range'); }
  if (hasMatches && match.present) conflict.push('not_found_with_match');
  if (conflict.length) return finish('CONFLICT',...conflict);
  if (unknown.length) return finish('INCOMPLETE','unclassified_rows');
  if (hasMatches) return finish('MATCHES_OBSERVED','matching_page_range');
  if (match.present) return finish('UPSTREAM_REPORTED_NOT_FOUND','exact_provider_not_found');
  return ctx.scope==='single' && valueOf(reportedCount)===0 ? finish('EMPTY_UNCONFIRMED','unconfirmed_empty') : finish('INCOMPLETE','batch_without_marker');
}
