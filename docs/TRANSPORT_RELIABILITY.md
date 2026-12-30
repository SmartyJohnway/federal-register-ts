# Opt-in transport reliability (Phase 3B)

```ts
import {FederalRegisterClient} from 'federal-register-ts';
import {classifyHttpFailure,getTransportFailureDetails} from 'federal-register-ts/dist/reliability';
const abort = new AbortController();
const client = new FederalRegisterClient({
  strictOptions: true,
  jsonpCallbackValidation: 'safe',
  transport: {
    timeoutMs: 4000,
    signal: abort.signal,
    retry: {maxAttempts: 3, maxElapsedMs: 10000, baseDelayMs: 250, maxDelayMs: 2000},
    captureHeaders: true,
    diagnosticPreviewChars: 80,
  },
});
try { await client.documents.find({documentNumber:'2025-12407'}); }
catch (error) { console.log(classifyHttpFailure(error),getTransportFailureDetails(error)); }
```
Omitted transport retains one attempt, exact one-argument injected fetch and old error types/values. With an explicit timeout/signal/retry budget, fetch receives `{signal}`; capture-only preserves one argument. Attempt timeout includes response body acquisition; timeout/budget/caller abort have a typed `FederalRegisterTransportError` exposed only via the optional entrypoint. A fetch implementation that ignores cancellation cannot be forced to terminate, but late resolution/rejection cannot change the settled result, cause retry or trigger body reading if cancellation already occurred. Caller signal is never aborted or mutated. Raw network errors remain original and are not retried; HTTP 429/503 alone may be retried, never other statuses or decoding anomalies. Retry budget includes first attempt and waits; use maxAttempts 1..10, positive finite integer maxElapsedMs, 0..2^31-1 ms base/max delays. Retry-After accepts decimal seconds or canonical UTC HTTP-date; invalid/overflow, cap exceeded or insufficient budget stops on the last actual HTTP response rather than ignoring the provider or retrying earlier. No automatic traversal of next links. Explicit public request headers accept only Accept, Accept-Language, User-Agent, Cache-Control, Pragma, If-None-Match and If-Modified-Since; they are snapshotted, combined with the optional signal, never captured as diagnostic request headers, and refuse redirects or cross-origin opaque navigation. Credentials and specialized headers require caller-controlled fetch. Optional retry jitter full randomizes the exponential component only; the Retry-After minimum still applies (default none).

`classifyHttpFailure`/`isHttpNotFound` distinguish upstream 404 from true semantic absence, without replacing existing error hierarchy. Optional immutable failure details contain attempt/status/delay/stop metadata, selected validated response headers only, no request URLs, auth/cookie headers, caller cancellation reason, or arbitrary response body values. `diagnosticPreviewChars` (0..65536) captures a structural-only masked preview, decoded text length/UTF8 re-encoding size and SHA256 when WebCrypto available, truncation flag. Digest is NOT original wire bytes; legacy rawText stays unchanged (including full large body) and this option is NOT a memory cap. Headers, evidence and digests are not implied by a legacy error. Explicit transport-policy details are local to the thrown object, and not a persisted evidence audit. Reuse of exactly the same thrown error object by a custom fetch can replace its previous diagnostic association.

`strictOptions: true` rejects unknown own string/symbol keys and nonplain/inherited option objects, default still permits historic unknown keys. Nested transport/retry options are explicitly validated when supplied. Safe JSONP permits conservative ASCII identifier/member paths including `$`, maximum 128 chars, rejects reserved root words and prototype/constructor segments. It neither executes callbacks nor guarantees real upstream accepts every SDK-permitted name. Legacy regex remains unchanged unless opted in. Paging minimum 1 is now accepted (official archived ordinary search sample returned HTTP 200), existing SDK ceilings 2,000 / executive order CSV 10,000 preserved; this is SDK validation, not provider acceptance for all endpoint sizes. Year condition domain remains 1700..2200, error message now reflects actual domain.

### URL credentials and legacy JSONP boundary

Use a credential-free HTTP(S) `baseUrl`. Do not place credentials or secrets in URLs: a caller-supplied legacy fetch may receive URL userinfo unchanged, standard Fetch/Request rejects such a URL, and caller logs/legacy raw error properties are not guaranteed redacted. Use a caller-controlled fetch for specialized authentication; Evidence redaction is not a general log sanitizer. Research rejects userinfo before calling fetch. Legacy JSONP methods return the unparsed, unvalidated raw string and never execute it. Opt-in `responseValidation: "structural"` validates matching callback wrapper, JSON and documented response structure while still returning a string. `jsonpCallbackValidation: "safe"` separately validates the requested callback name. Never execute or eval upstream JSONP.
