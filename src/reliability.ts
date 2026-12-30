/** Optional reliability diagnostics, without new root runtime exports. */
export {FederalRegisterTransportError,FederalRegisterResponseLimitError,classifyHttpFailure,isHttpNotFound,getTransportFailureDetails} from './core/reliability';
export type {FederalRegisterRetryPolicy,FederalRegisterTransportPolicy,TransportStopReason,TransportAttempt,TransportFailureDetails,DecodedTextDiagnostic,HttpFailureCategory,HttpFailureClassification} from './core/reliability';
