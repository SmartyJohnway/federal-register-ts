# Discovery and adoption — 2.1.0

**Version-specific documentation.** Verify registry availability independently; this guide does not by itself establish publication. The optional discovery subpath is additive. Existing Core methods, projections, Raw Responses, Evidence V1, Research, error semantics and transport defaults remain unchanged.

- [繁體中文](DISCOVERY.zh-TW.md) · [Production guide](PRODUCTION_GUIDE.md) · [API reference](API_REFERENCE.md)
- Use `federal-register-ts/discovery` with NodeNext, Node16 or Bundler TypeScript resolution. For legacy node resolution, `federal-register-ts/dist/discovery` is the documented alias; both point to the same implementation. No other new deep path is public.
- All four functions are synchronous and pure: no HTTP request, automatic fallback, retry, cache, clock, timer, or mutation. The examples below show **explicit caller requests** using the existing client; they do not run automatically. Configure a bounded client and caller pacing as explained in the Production Guide. Use offline mocks for negative and stress tests.

## 1. Public Inspection: evidence-aware state

Ordinary search, named-date availability and current issue are different routes/modes. Do not make ordinary search require an availability date and do not mix issue-date and ordinary search filters. Current means the latest available issue, not necessarily today; it cannot be paginated via the existing client. A known 2026-12-31 observation returned HTTP 200 with count 0, absent results and a provider unavailability message; the previous dated issue provided 77 rows. Earlier ordinary searches returned nonempty rows without available_on. A zero count is not proof of no eligible documents.

```ts
import { FederalRegisterClient } from 'federal-register-ts';
import { analyzePublicInspection } from 'federal-register-ts/discovery';

export async function inspectSearch(client: FederalRegisterClient) {
  const source = await client.publicInspection.search({
    conditions: { specialFiling: true }, perPage: 1,
    fields: ['document_number', 'filing_type'],
  });
  return analyzePublicInspection(source, { mode: 'search' });
}

export async function inspectDate(client: FederalRegisterClient, requestedDate: string) {
  const source = await client.publicInspection.availableOn({
    availableOn: requestedDate, fields: ['document_number', 'filing_type'],
  });
  return analyzePublicInspection(source, { mode: 'availableOn', requestedDate });
}
```

**Raw wire example (ordinary search).** The recognized unavailability field is `meta.pil_unavailability_message`, not `meta.message`. The archived 2026-12-31 response had HTTP 200, `count: 0`, a nonblank string at that field, and no `results` key. A minimal illustrative envelope is `{"count":0,"meta":{"pil_unavailability_message":"Provider reports the public inspection list unavailable."}}`. With `{ mode: "search" }` this yields `UPSTREAM_REPORTED_UNAVAILABLE`, a present `unavailabilityMessage`, and absent `retrievedRows`. Do not synthesize this marker from a 404, clock, generic message, or zero count. A positive count/nonempty rows with the recognized message is a conflict; a malformed recognized field is unknown/invalid. This is observed provider evidence, not a guaranteed service schedule or permanent wire schema.

Use the explicit context matching the request, including metadataOnly: true for a metadata-only ordinary search. States:
- UPSTREAM_REPORTED_UNAVAILABLE: actual nonblank provider message, no matching positive count or nonempty rows. Do not hard-code a clock schedule or automatically query a different mode. If the message conflicts with data, state is CONFLICT.
- OBSERVED_ISSUE_SNAPSHOT: dated/current envelope with count reconciled to observed rows and at least one valid zoned issue timestamp. No claim of actual requested issue date or legal completeness.
- OBSERVED_ROWS: rows actually returned, not total records. EMPTY_WITHOUT_SNAPSHOT is a dated/current empty envelope without confirmed timestamp; cause unknown.
- PROVIDER_REPORTED_ZERO is ordinary reported count0, not proven semantic absence; COUNT_ONLY indicates explicit metadata-only.
- UNKNOWN and CONFLICT retain incomplete/malformed/contradictory evidence.

Each observation is absent, invalid or present; present timestamp may be null. No invented results or timestamp. A field labelled invalid is not replaced with a convenient value. Malformed provider shape is not a new HTTP error class. Invalid context raises the existing RequestValidationError with no raw value echoed. SDK HTTP/transport errors must be handled before analysis using existing classifiers; this helper does not catch them or reinterpret 404. JSONP text and other formats are not PI JSON envelopes. No change to date-only filedAt parameter contract. Current reopening and deployed filter details remain bounded.

## 2. Citation: parse, retain and classify multiple rows

A Federal Register page can contain both the beginning of one item and the end of another. For example 91 FR 69532 yielded two documents in a bounded official observation, one starting and one spanning. Pass the original typed response, not a transformed single record. The helper also accepts raw unknown JSON and keeps that type unknown.

```ts
import { FederalRegisterClient } from 'federal-register-ts';
import { parseFrCitation, analyzeCitationMatches } from 'federal-register-ts/discovery';

export async function citationExample(client: FederalRegisterClient, input: string) {
  const citation = parseFrCitation(input);
  const source = await client.documents.findByCitation({
    citation, fields: ['document_number', 'title', 'volume', 'start_page', 'end_page'],
  });
  return analyzeCitationMatches(source, citation, { scope: 'single' });
}
```

Parser grammar: ASCII positive safe decimal integers without leading zeros, ASCII space/tab separators and case-insensitive FR; max 128 UTF-16 code units. Reject malformed syntax, extra lines, non-ASCII whitespace, decimal/exponent/overflow, and ambiguous values locally, without including raw input in the error. Existing object-form lookup is unchanged. For a caller explicitly analysing a multi-citation envelope, use scope: 'batch'; row membership is based on actual numeric volume/start/end only, not sequence or a citation string. STARTING, SPANNING, UNKNOWN, OUTSIDE_REQUEST and CONFLICT partition all rows by index in original order. Duplicates and raw envelope are preserved. Both starting and spanning rows may matter; never pick the first automatically.
- Exact provider not_found marker can establish UPSTREAM_REPORTED_NOT_FOUND, not legal nonexistence. Count mismatch, contradictory range or marker plus match means CONFLICT; missing or invalid page evidence leaves UNKNOWN rows and incomplete status. A missing/empty response is not a 404 or proof of absence. Existing Core and Raw/JSONP behaviour remains intact.
- Query fields are never injected by the helper. The example explicitly selects the fields required for range analysis.

## 3. Agency discovery: explicit catalog, local ranking

Existing agencies.suggestions is upstream typeahead. Pinned provider source limits suggestions to 10 and uses name/short-name matching; actual deployed behavior is not guaranteed. Use it by explicit request, with narrow fields; empty and missing term behavior is not changed. If a local catalog is needed, fetch it explicitly or provide caller-owned data; no new remote search route.

```ts
import { FederalRegisterClient } from 'federal-register-ts';
import { filterAgencyCatalog } from 'federal-register-ts/discovery';

export async function discoverFromCatalog(client: FederalRegisterClient, query: string) {
  const catalog = await client.agencies.list({ fields: ['id', 'slug', 'name', 'short_name'] });
  return filterAgencyCatalog(catalog, query, {
    provenance: { kind: 'agencies.list' }, maxMatches: 20,
  });
}

export async function discoverFromTypeahead(client: FederalRegisterClient, term: string) {
  return client.agencies.suggestions({ term, fields: ['id', 'slug', 'name', 'short_name'] });
}
```

Ranking is deterministic normalized exact slug, exact short name, exact name, prefix, then all-token prefix within one field. Normalize via NFKC/lowercase/separator collapse only for matching, no edit distance or translation. Ties are by original index; do not select a top row automatically. Raw rows, duplicate IDs, missing/invalid IDs, partially usable and unusable rows, total matches vs returned/truncated and top-rank tie are exposed. Provenance is caller-supplied and not independently certified. Default local maxRows=10000, maxMatches=20; bounds 1..10000 and 1..1000. Query 128 and name fields 1024 UTF-16 code units; reject control characters, lone surrogates and blank query. Reject malformed options/catalog before scanning, not a hidden truncated sample. No guess at an invalid slug on 400; classify 404 without claiming semantic absence.

## 4. Executive orders, commenting and semantic boundaries (Core, no new API)

Use explicit publication year or signing year; do not conflate them. Existing executiveOrderNumbers string filters and subtype are available in Core; the historical includePre1994Docs option remains provider/feature-flag dependent. Preserve lexical executive order number, null and missing. A legacy deep normalized object getter is a different contract. Full-text hits are not proof of issue/case identity, regulatory applicability, or eligibility to comment.

```ts
import { FederalRegisterClient } from 'federal-register-ts';

export async function executiveOrdersByPublicationYear(client: FederalRegisterClient, year: number) {
  return client.documents.search({
    conditions: { types: ['PRESDOCU'], presidentialDocumentTypes: ['executive_order'], publicationDate: { year } },
    fields: ['document_number', 'title', 'executive_order_number', 'publication_date', 'signing_date', 'subtype'],
    order: 'newest', perPage: 10,
  });
}

export async function commentCandidates(client: FederalRegisterClient, term: string) {
  return client.documents.search({
    conditions: { term, acceptingComments: true },
    fields: ['document_number', 'title', 'comments_close_on', 'comment_url'],
    order: 'newest', perPage: 5,
  });
}
```

Verify actual comment eligibility and deadlines from the source; NOTICE/PRORULE alone is insufficient. Search ordering and search type should be explicit when comparing the API to a website. The website may apply different search defaults. A single effective_on may not enumerate all staggered effective dates; review official DATES/full text when needed. Abstract formatting may differ from rendered summaries. Treat provider count as reported and distinguish retrieved rows; these are source/representation differences, not reasons to silently rewrite data.

## 5. Security and interpretation

Helpers use own-data access for relevant fields, reject malformed options, and do not execute getters. Provider analysis returns uncertain observations for malformed inputs; dense arrays only. Pure analysis bounds at most 10,000 rows, reports limit_exceeded UNKNOWN rather than silent truncation. Caller-supplied noncooperative Proxy traps are not a security sandbox; no general memory or legal completeness guarantee. Generated result structures are frozen, not original data: the original source reference is retained, and if the caller mutates it the analysis becomes stale. Source/provider message/sourceRef are not log sanitizers. Log only selected state/reason/count information, preserve raw evidence separately when authorized.

No new default request cap, transport queue, timeout, retry, error subclass or upstream watch is introduced. See [Production guide](PRODUCTION_GUIDE.md) and [Evidence and Research](EVIDENCE_RESEARCH.md) for bounded operation; compare actual source/operator/data type evidence instead of interpreting unknowns as facts.

The parser returns a fresh mutable Core citation request record; citation analysis copies and freezes its own citation evidence.
