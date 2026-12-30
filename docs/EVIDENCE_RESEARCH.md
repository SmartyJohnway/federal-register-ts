# Optional Evidence V1 and bounded Research (Phase 3C candidate)
Evidence schemaVersion=1 is independent of the SDK version. `dist/evidence` and `dist/research` are opt-in entrypoints. Core does not import them and the root runtime namespace is unchanged.

```ts
import {FederalRegisterClient} from 'federal-register-ts';
import {createEvidenceFetch,createNormalizedFact} from 'federal-register-ts/dist/evidence';
const evidence = createEvidenceFetch(fetch, {
  sourceId: 'federal-register', queryValues: 'public', captureBody: 'public',
  maxBodyBytes: 1_048_576, maxTotalBodyBytes: 16_777_216,
});
const client = new FederalRegisterClient({fetch:evidence.fetch,responseValidation:'structural'});
const data = await client.documents.find({documentNumber:'2025-12407'});
const normalized = createNormalizedFact({factId:'document-2025-12407',observed:evidence.read(),
  sdkVersion:'1.2.0-rc.2',decoderVersion:'document-v1',data,
  validationStatus:'structural',requestedFields:['title','abstract','explanation']});
```
Use the version of the actual installed SDK when supplying sdkVersion (caller-provided, not an attestation of installation). ObservedFact is an immutable per-fetch observation, not a verified legal finding. Requested/effective URLs preserve encoded query order/value when explicit public capture allows and no redaction/normalization is needed; `exact=false` otherwise. Effective URL null means unavailable. Default query values redacted; credential-like keys/recognizable values, userinfo, fragments, opaque cursors and unknown keys redacted, paths outside approved origin masked. Public query value mode is for known public terms; never provide secrets. No authorization/cookie headers or raw exception messages retained. Body capture is not enabled by default. Explicit public-body capture retains exact Fetch response body bytes after Fetch decoding (not on-the-wire compressed HTTP bytes), SHA256, byte size and base64 within per-body, aggregate and time limits. For missing/overflow/timeout/credentials/unapproved source/clone/hash failure, body is unavailable (never invent size/hash). A full raw public body is NOT content-redacted and may include public pagination tokens or echoed search terms; only opt in for intentionally public nonconfidential responses. Clone cancellation is best-effort; no guarantee of process memory cap or cancellation of a noncooperative custom Fetch. Metadata/observation overflow is explicit. `externalizeObservedBody` is pure caller reference conversion, not a storage upload or verified external read. NormalizedFact references actual observed IDs, explicitly distinguishes null/missing/present for requested fields, preserves JSON types and source values in explicit transformation records, and rejects non-JSON data/cycles. DerivedFinding carries algorithm, criteria, coverage, assumptions/confidence and unresolved issues separately from provider facts. Records are provenance artifacts, not authenticated assertions from the government.

```ts
import {researchDocuments} from 'federal-register-ts/dist/research';
const result = await researchDocuments({
  search:{conditions:{term:'steel'},perPage:10},
  maxPages:3,maxItems:30,maxElapsedMs:10000,
  retry:{maxAttempts:2,maxElapsedMs:5000},
},{sdkVersion:'1.2.0-rc.2',evidence:{queryValues:'public'}});
console.log(result.stopReason,result.complete,result.reportedCount,result.documents);
```
Research is a separate document search engine, not automatic behavior of Core. The first page uses the canonical document service. It follows only exact unmodified provider-supplied absolute next links in the configured origin and document path; explicit filter changes, wrong origin/path, credentials, malformed query, suspicious normalization and unapproved navigation rejected before another call. Initial and continuation fetches opt into redirect:error and credentials:omit. A custom Fetch ignoring redirect policy cannot be made to undo its external request; unexpected effective identity is rejected when observed. Opaque cursor value is passed through to Fetch, redacted from URL evidence and not copied into normalized public page metadata. No invented next-page URL or arbitrary deep-pagination Core method, CAP002 remains deferred. Required page/item/time budgets, optional cancellation and retry, stable document_number dedup, separate scanned/duplicate/unidentified counts. COMPLETE means observed exhaustion reconciled with reported count/pages and no guard or ambiguity within the query, never proof of all regulatory records or legal conclusion. Other reasons PAGE_LIMIT, ITEM_LIMIT, TIME_LIMIT, CYCLE, UPSTREAM_ERROR, INCOMPLETE, ABORTED; metadata-only nonzero, count drift/cap, duplicate/missing identity and policy restrictions preclude full completeness. No automatic storage or external calls beyond explicit research fetches and bounded retries. Each result references ObservedFact, normalized page excerpts, and DerivedFinding. No evidence gate or output can turn a limited sample into legal certainty.

### Exact navigation policy

The allowed navigation keys are `page`, `per_page`, `cursor`, and `format`; duplicates reject. `page` must be positive safe integer decimal, `per_page` decimal 1–2000 and equal to initial value when supplied initially, `format` can only be `json`, and an explicit `cursor` must be nonempty. All other query keys must be present in the initial query with identical ordered values. Without an opaque cursor, initial filter keys cannot be omitted; with a nonempty opaque cursor, omission is allowed under the opaque-cursor policy (the SDK does not inspect or establish the state encoded by the provider), but an explicitly changed filter is still rejected. Unknown navigation keys (including `search_after_cursor`) fail closed; upstream acceptance of every possible next-link form is not established. Exact provider origin/path and credential-free URLs are mandatory, as described above. `COMPLETE` is bounded observed reconciliation, not independent proof of opaque cursor semantics or uncapped provider completeness.
