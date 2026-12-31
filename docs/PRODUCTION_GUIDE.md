# Production usage guide — federal-register-ts 2.1.0-rc.1

Practical, opt-in guidance bundled with the 2.1 additive candidate. It does not change the 2.0.0 runtime defaults, types, or supported runtime matrix. Confirm registry availability before installation. See the [migration guide](MIGRATION_2_0.md) for 1.x upgrades and the [Traditional Chinese guide](PRODUCTION_GUIDE.zh-TW.md).

```bash
npm install federal-register-ts@2.1.0-rc.1
```

**Start slowly.** FederalRegister.gov is a public service, not an unrestricted bulk-download or stress-test target. There is no verified universal safe requests-per-second limit. Use one in-flight operation by default in your application, small pages, explicit budgets, and caching where appropriate. Do not use unrestricted `Promise.all` for arbitrary retrievals. Do load/adversarial testing with an offline mock, not the public service. If you see throttling, an IP deactivation notice, 403 or persistent service unavailability, stop; do not retry via a different address or route.

## 1. A bounded client, with safe error summaries

The SDK default performs one attempt and has no default timeout, request-URL limit, response-body cap or queue. For production use, choose explicit settings. This example is a starting policy, not an official provider quota or a guarantee of memory use. Pass a caller-owned `AbortSignal` if needed.

For canonical subpath imports such as `federal-register-ts/reliability`, use TypeScript moduleResolution Node16, NodeNext or Bundler with the corresponding module setting. Legacy node/node10 resolution does not follow package exports; if migration is impractical, the historical `federal-register-ts/dist/reliability` path remains available. TypeScript compilation does not itself certify a bundler runtime.

Validate the chosen policy per operation before using it globally. Structural validation adds envelope and format checks and can reject new upstream shapes; the mandatory default typed guard remains available without the added structural checks. Strict URL policy rejects redirects and mismatched effective origins; legitimate enterprise proxy redirects may therefore fail. Investigate rather than blindly disabling policy or bypassing the typed gate.

```ts
import { FederalRegisterClient } from 'federal-register-ts';
import { classifyHttpFailure, getTransportFailureDetails } from 'federal-register-ts/reliability';

export function productionClient(fetchImpl?: typeof fetch, signal?: AbortSignal) {
  return new FederalRegisterClient({
    baseUrlPolicy: 'strict',
    responseValidation: 'structural',
    ...(fetchImpl ? { fetch: fetchImpl } : {}),
    transport: {
      timeoutMs: 5000,
      maxRequestUrlBytes: 16384,
      maxResponseBytes: 8 * 1024 * 1024,
      retry: { maxAttempts: 2, maxElapsedMs: 12000, baseDelayMs: 500, maxDelayMs: 3000, jitter: 'full' },
      captureHeaders: true,
      ...(signal ? { signal } : {}),
    },
  });
}

export function failureSummary(error: unknown) {
  const classification = classifyHttpFailure(error);
  const details = getTransportFailureDetails(error);
  return {
    category: classification.category,
    status: classification.status,
    rateLimited: classification.status === 429,
    temporarilyUnavailable: classification.status === 503,
    stopReason: details?.stopReason,
    operationOutcome: details?.operationOutcome,
    attempts: details?.attempts.length,
    retryAfter: details?.headers?.['retry-after'],
  };
}

// Caller-owned pacing: one operation at a time, stop on first error.
const pause = () => new Promise<void>(resolve => setTimeout(resolve, 1000));
export async function runSerial<T, R>(
  inputs: readonly T[], operation: (input: T) => Promise<R>, pace: () => Promise<void> = pause,
) {
  const completed: { input: T; value: R }[] = [];
  for (const [index, input] of inputs.entries()) {
    if (index > 0) await pace();
    try { completed.push({ input, value: await operation(input) }); }
    catch (error: unknown) {
      return { completed, failure: { input, ...failureSummary(error) }, unstarted: inputs.slice(index + 1) };
    }
  }
  return { completed, failure: undefined, unstarted: [] };
}

// Example entrypoint; importing this module alone makes no requests.
export async function example() {
  const client = productionClient();
  return runSerial(['2025-12407', '2025-16152'], documentNumber =>
    client.documents.find({ documentNumber, fields: ['document_number', 'title'] }));
}
```

- `maxAttempts: 2` includes the first request; at most one eligible retry. Retry only HTTP 429/503. No automatic retry of 500, network errors, response-shape errors or body-limit errors. Never wrap this example in an unbounded retry loop. The first eligible 429/503 may be retried inside the SDK before the caller sees the terminal result. For service-protection checks such as P6, omit retry entirely; if any deactivation or throttling notice is observed, stop instead of issuing more probes.
- `Retry-After` accepts integer seconds or RFC 9110 HTTP dates. Invalid, over-cap or over-budget values stop on the last actual response, not a shorter substitute wait. The optional full jitter affects exponential delay, not the provider's requested minimum. A service-protection stop is not a reason to send more requests.
- The serial loop starts no new operation after an error, leaves unstarted work visible, and does not retry a failed item. Its one-second pacing is illustrative; increase it or pause according to provider signals. It controls this queue, not other processes, separate clients or SDK-internal retry timing. A non-cooperative custom Fetch cannot be forcibly terminated.
- Use `status` with `classifyHttpFailure` for 429/503; `upstream_http` is the existing category, not a specialized rate-limit class. `stopReason` describes transport; `operationOutcome` describes decoding/operation failure. If no details exist, leave them undefined. An HTTP 404 alone does not prove semantic absence.
- Do not blindly log error objects, rawText, arbitrary messages, request URLs, or government response bodies. Raw errors may contain provider text; classification and selected diagnostics are safer, not a universal log sanitizer. Preserve raw evidence separately only when needed and authorized.
- Resource caps bound encoded URL and decoded body acquisition (including error bodies); they are not wire-compression or total-memory guarantees. See [Transport reliability](TRANSPORT_RELIABILITY.md).

## 2. Agency batch lookup: reconcile what was actually returned

`documents.findMany` may return `errors.not_found`. `agencies.findMany` returns an array; the upstream can omit requested agencies without an error envelope. Explicitly select `id` when doing reconciliation. Never manufacture a provider `not_found` assertion, and never interpret an unidentified row as a verified absent ID.

```ts
import { FederalRegisterClient } from 'federal-register-ts';

type AgencyRow = { readonly id?: number | null | undefined };
export function reconcileAgencyIds(requested: readonly number[], rows: readonly AgencyRow[]) {
  const wanted = new Set(requested);
  const seen = new Set<number>();
  const unexpected = new Set<number>();
  const duplicateResponseIds = new Set<number>();
  let unidentifiedRows = 0;
  for (const row of rows) {
    const id = row.id;
    if (typeof id !== 'number' || !Number.isSafeInteger(id) || id < 1) { unidentifiedRows++; continue; }
    if (seen.has(id)) duplicateResponseIds.add(id);
    seen.add(id);
    if (!wanted.has(id)) unexpected.add(id);
  }
  return {
    observedIds: [...wanted].filter(id => seen.has(id)),
    notObservedIds: [...wanted].filter(id => !seen.has(id)),
    unidentifiedRows,
    unexpectedIds: [...unexpected],
    duplicateResponseIds: [...duplicateResponseIds],
    // Counts/identity reconciliation only; NOT proof of nonexistence.
    semanticAbsenceEstablished: false as const,
  };
}

export async function agencyExample(client: FederalRegisterClient) {
  const ids = [145, 492] as const;
  const rows = await client.agencies.findMany({ ids, fields: ['id', 'name', 'slug'] });
  return reconcileAgencyIds(ids, rows);
}
```

`notObservedIds` means exactly that; recheck only if justified. Unidentified or unexpected rows and duplicate IDs must not imply complete coverage. Do not invent missing agency data or align by array order. `json_url` in agency list responses is an optional index augmentation, not a valid selectable `AgencyField`.

## 3. Reported counts, retrieved rows, and completeness

In one bounded official observation on 2026-12-31, the same unfiltered query (`per_page=1`) returned ordinary count 10,000 and metadata-only count 1,015,953, with no metadata-only `results`. These are upstream reported values from that observation, not universal limits or the verified legal-record total. A metadata-only response does not scan documents.

```ts
import { FederalRegisterClient } from 'federal-register-ts';

type SearchObservation = { readonly count?: number | undefined; readonly results?: readonly unknown[] | undefined };
export function searchObservation(value: SearchObservation, metadataOnly: boolean) {
  return {
    providerReportedCount: typeof value.count === 'number' ? value.count : undefined,
    retrievedRows: Array.isArray(value.results) ? value.results.length : 0,
    rowsObserved: Array.isArray(value.results),
    metadataOnly,
    completeCoverageEstablished: false as const,
  };
}

export async function countExample(client: FederalRegisterClient, pace = () => new Promise<void>(resolve => setTimeout(resolve, 1000))) {
  const ordinary = await client.documents.search({ perPage: 1, conditions: { term: 'steel' } });
  await pace();
  const metadata = await client.documents.search({ perPage: 1, conditions: { term: 'steel' }, metadataOnly: true });
  return [searchObservation(ordinary, false), searchObservation(metadata, true)];
}
```

Prefer the separate, bounded `researchDocuments` helper when you need paged retrieval, explicit page/item/time limits, deduplication and honest stop reasons. A result's `complete` is bounded observed reconciliation of that query, not legal completeness. Follow qualifying provider next links only; unknown `search_after_cursor` is not a supported Core request capability. Do not infer zero hits merely because metadata has no rows. See [Evidence & Research](EVIDENCE_RESEARCH.md).

## 4. Typed validation, structural validation and raw responses

Known present fields are type-checked in the default JSON mode. An object containing only unknown keys can still pass that mode; `responseValidation: 'structural'` adds required envelope and format checks (for example, a search must have count). Missing, explicit null and unknown differ. With explicit `rawResponses`, JSON is unknown and still subject to HTTP and request/transport policy; there is no hidden fallback. JSONP remains a string, never execute it; structural mode checks supported wrapper/JSON patterns.

Upstream contracts can drift. A bounded 2026-12-31 observation confirmed `topics.suggestions` HTTP 500 (also observed 2026-09-22); no claim of permanent outage. An archived known image identifier `TRUMP` succeeded with the `.json` route and added timestamp fields in the latest sample; this does not establish every image identifier or a new SDK typed field. Site notification successful deployed identifier remained unconfirmed. OpenAPI enums, bounds and live responses may differ; do not treat a provider sample as an exhaustive schema. Use pinned versions and retain source/context provenance.

These examples are operational recommendations, not changes to the SDK public contract. No empirical low-rate guarantee, legal completeness, or upstream SLA is claimed.


[Discovery and adoption](DISCOVERY.md).
