# Opt-in transport reliability (Phase 3B)

For a bounded production client, safe logging and caller-owned sequential pacing, see the [repository Production Guide](https://github.com/SmartyJohnway/federal-register-ts/blob/0c1e6c256ee172a4d22be5f9681ffd6f5c75f25e/docs/PRODUCTION_GUIDE.md). The SDK does not provide a global request queue or a verified provider rate limit.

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
Omitted transport retains one attempt, exact one-argument injected fetch and old error types/values. With an explicit timeout/signal/retry budget, fetch receives `{signal}`; capture-only preserves one argument. Attempt timeout includes response body acquisition; timeout/budget/caller abort have a typed `FederalRegisterTransportError` exposed at the root and reliability entrypoint. A fetch implementation that ignores cancellation cannot be forced to terminate, but late resolution/rejection cannot change the settled result, cause retry or trigger body reading if cancellation already occurred. Caller signal is never aborted or mutated. Raw network errors remain original and are not retried; HTTP 429/503 alone may be retried, never other statuses or decoding anomalies. Retry budget includes first attempt and waits; use maxAttempts 1..10, positive finite integer maxElapsedMs, 0..2^31-1 ms base/max delays. Retry-After accepts nonnegative decimal integer seconds (not fractional seconds) or all three RFC 9110 HTTP-date forms (IMF-fixdate, RFC850 and asctime). Invalid/overflow, cap exceeded or insufficient budget stops on the last actual HTTP response rather than ignoring the provider or retrying earlier. See [RFC 9110](https://www.rfc-editor.org/rfc/rfc9110.html#section-10.2.3). No automatic traversal of next links. Explicit public request headers accept only Accept, Accept-Language, User-Agent, Cache-Control, Pragma, If-None-Match and If-Modified-Since; they are snapshotted, combined with the optional signal, never captured as diagnostic request headers, and refuse redirects or cross-origin opaque navigation. Credentials and specialized headers require caller-controlled fetch. Optional retry jitter full randomizes the exponential component only; the Retry-After minimum still applies (default none).

`classifyHttpFailure`/`isHttpNotFound` distinguish upstream 404 from true semantic absence, without replacing existing error hierarchy. Optional immutable failure details contain attempt/status/delay/stop metadata, selected validated response headers only, no request URLs, auth/cookie headers, caller cancellation reason, or arbitrary response body values. `diagnosticPreviewChars` (0..65536) captures a structural-only masked preview, decoded text length/UTF8 re-encoding size and SHA256 when WebCrypto available, truncation flag. Digest is NOT original wire bytes; legacy rawText stays unchanged (including full large body) and this option is NOT a memory cap. Headers, evidence and digests are not implied by a legacy error. Explicit transport-policy details are local to the thrown object, and not a persisted evidence audit. Reuse of exactly the same thrown error object by a custom fetch can replace its previous diagnostic association.

`strictOptions: true` rejects unknown own string/symbol keys and nonplain/inherited option objects, mandatory by default in 2.0; false is retired. Nested transport/retry options are explicitly validated when supplied. Safe JSONP permits conservative ASCII identifier/member paths including `$`, maximum 128 chars, rejects reserved root words and prototype/constructor segments. It neither executes callbacks nor guarantees real upstream accepts every SDK-permitted name. Safe grammar is mandatory in 2.0. Paging minimum 1 is now accepted (official archived ordinary search sample returned HTTP 200), existing SDK ceilings 2,000 / executive order CSV 10,000 preserved; this is SDK validation, not provider acceptance for all endpoint sizes. Year condition domain remains 1700..2200, error message now reflects actual domain.

### URL credentials and legacy JSONP boundary

Use a canonical credential-free HTTP(S) base URL. Canonical base URL does not mean that internal repeated path separators are collapsed. Both default and explicit strict modes preserve a valid internal empty path segment (for example, https://api.example.test/api//v1); trailing slashes are removed before joining SDK operation paths. Prefer a conventional single-separator base path unless the provider explicitly requires otherwise. SDK containment is evaluated against the configured path, not a claim about proxy or server path normalization. Explicit strict mode also rejects an unexpected observed effective URL. Credentials are rejected even in the default client; use caller-controlled fetch for specialized authentication. Explicit strict mode additionally governs redirects. Evidence redaction is not a general log sanitizer. JSONP uses safe callback input grammar by default; structural validation checks wrapper/JSON and documented route-specific bare JSON responses. Raw text is never executed.

### Optional resource and strict URL policy
```ts
import { FederalRegisterClient, RequestValidationError } from 'federal-register-ts';
import { FederalRegisterResponseLimitError, FederalRegisterTransportError, getTransportFailureDetails } from 'federal-register-ts/dist/reliability';
const client = new FederalRegisterClient({
  baseUrlPolicy: 'strict',
  transport: { maxRequestUrlBytes: 16384, maxResponseBytes: 8 * 1024 * 1024, timeoutMs: 5000 },
});
try { await client.documents.find({ documentNumber: '2025-12407' }); }
catch (error) {
  if (error instanceof RequestValidationError || error instanceof FederalRegisterResponseLimitError || error instanceof FederalRegisterTransportError) {
    console.log(error.name, getTransportFailureDetails(error));
  }
}
```
- For untrusted or potentially large responses, choose explicit maxRequestUrlBytes, maxResponseBytes and timeoutMs as appropriate for the application (for example, 16384 encoded URL bytes, 8 MiB decoded body and 5000 ms). Defaults intentionally impose no size cap or timeout; these controls are not a total process-memory bound, provider limit or guarantee that a non-cooperative custom Fetch stops. Omitted limits retain legacy behavior. maxRequestUrlBytes (positive integer) counts the final encoded URL in UTF-8 before any Fetch, including base/path/query; no truncation, deduplication, implicit batching or provider capacity claim. It is not a cap on caller-owned object or intermediate serialization allocations.
- maxResponseBytes (nonnegative integer) bounds bytes read from the decoded Fetch body, including errors and each retry attempt, not compressed wire bytes or total process memory. Read incrementally, reject typed FederalRegisterResponseLimitError on limit_exceeded or stream_unavailable; observedBytes is the bytes seen (null if stream unavailable), not a claimed complete body length. No partial successful return, rawText or digest after rejection; no retry on cap. Content-Length alone is untrusted. Cancellation is best effort, an upstream chunk may already be allocated; timeout is separate from size limits.
- baseUrlPolicy: 'strict' rejects userinfo (including empty), controls, noncanonical origin/path and ambiguous percent-encoding; allows canonical credential-free HTTP(S) base. Explicit strict mode requests redirect:error and rejects unexpected observed effective URL and cross-origin opaque navigation. A custom Fetch that ignores redirect policy cannot be made to undo an external request. Canonical credential-free base URL is mandatory even without the explicit strict redirect policy. Invalid base URL diagnostics do not echo the supplied URL.
- A completed transport does not mean successful decoding. On decoder/operation failure, operationOutcome distinguishes response_anomaly/upstream_http/etc. from transport stopReason; use getTransportFailureDetails(error). ResponseLimit, Transport and ResponseShape classes are available at the root with the same identity as their documented subpaths.
- Request validation in RC.3 rejects unsafe integers, inherited/accessor/symbol/cyclic request fields, sparse/non-data arrays and unknown keys in nested selectors. Plain/null-prototype own data supported. Invalid Unicode query strings throw RequestValidationError before Fetch, as with path identifiers. This is invalid-input hardening, not a broad new default retry or response policy.
