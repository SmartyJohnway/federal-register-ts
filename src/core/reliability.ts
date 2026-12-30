/** Public optional transport diagnostics; root runtime exports remain frozen. */
import {FederalRegisterError,FederalRegisterHttpError,PublicInspectionIssueConditionError} from './errors';
import {RequestValidationError} from '../request/validation';
import {FederalRegisterResponseShapeError} from './internal/validate-response-shape';
export type TransportStopReason='completed'|'not_retryable'|'attempt_limit'|'budget'|'retry_after_exceeds_cap'|'retry_after_invalid'|'aborted'|'timeout'|'transport_failure'|'response_limit';
export class FederalRegisterTransportError extends FederalRegisterError {
  constructor(readonly kind:'aborted'|'timeout'|'budget'){super(`Federal Register transport ${kind}`);this.name='FederalRegisterTransportError';}
}
export class FederalRegisterResponseLimitError extends FederalRegisterError {
  constructor(readonly reason:'limit_exceeded'|'stream_unavailable',readonly limitBytes:number,readonly observedBytes:number|null,readonly status:number|null){super(reason==='limit_exceeded'?'Federal Register response exceeds configured byte limit':'Federal Register response cannot be read with configured byte limit');this.name='FederalRegisterResponseLimitError';}
}
export interface TransportAttempt {readonly attempt:number;readonly status?:number;readonly elapsedMs:number;readonly retryDelayMs?:number;readonly outcome:'response'|'aborted'|'timeout'|'budget'|'transport_failure'|'response_limit';}
export interface DecodedTextDiagnostic {readonly representation:'UTF8_REENCODED_RESPONSE_TEXT';readonly utf8Bytes:number;readonly codeUnits:number;readonly sha256:string|null;readonly preview:string;readonly truncated:boolean;readonly redaction:'STRUCTURAL_ONLY';}
export interface TransportFailureDetails {readonly attempts:readonly TransportAttempt[];readonly stopReason:TransportStopReason;readonly elapsedMs:number;readonly headers?:Readonly<Record<string,string>>;readonly diagnostic?:DecodedTextDiagnostic;/** Operation result is independent of transport stopReason. */readonly operationOutcome?:HttpFailureCategory;}
export {getTransportFailureDetails} from './internal/failure-evidence';
export type HttpFailureCategory='request_validation'|'upstream_404'|'upstream_http'|'response_anomaly'|'transport_aborted'|'transport_timeout'|'transport_budget'|'response_limit'|'unknown';
export interface HttpFailureClassification{readonly category:HttpFailureCategory;readonly status?:number;}
/** HTTP 404 does not establish document deletion or semantic nonexistence. */
export function classifyHttpFailure(error:unknown):HttpFailureClassification{
  if(error instanceof FederalRegisterResponseLimitError)return {category:'response_limit',...(error.status===null?{}:{status:error.status})};
  if(error instanceof RequestValidationError)return {category:'request_validation'};
  if(error instanceof FederalRegisterTransportError)return {category:error.kind==='aborted'?'transport_aborted':error.kind==='timeout'?'transport_timeout':'transport_budget'};

  if(error instanceof FederalRegisterHttpError){const s=error.status;return {category:s===404?'upstream_404':s>=200&&s<300?'response_anomaly':'upstream_http',status:s};}
  if(error instanceof FederalRegisterResponseShapeError)return {category:'response_anomaly',status:error.status};
  if(error instanceof PublicInspectionIssueConditionError)return {category:'response_anomaly',status:200};
  return {category:'unknown'};
}
export function isHttpNotFound(error:unknown):boolean{return classifyHttpFailure(error).category==='upstream_404';}
export type {FederalRegisterRetryPolicy,FederalRegisterTransportPolicy} from './policy';
