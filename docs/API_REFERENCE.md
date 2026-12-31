# API Reference

This document is the normative API reference for `federal-register-ts`, an independent TypeScript SDK for the FederalRegister.gov API.

All methods are accessed via an instance of `FederalRegisterClient`, organized into 14 top-level operation namespaces comprising the 53 canonical operations from the historical frozen baseline plus post-release additive capability extensions (54 operations total, including CAP-001 `client.topics.list()`).

---

## Client Instantiation

```typescript
import { FederalRegisterClient } from 'federal-register-ts';

// Default configuration (points to https://www.federalregister.gov/api/v1)
const client = new FederalRegisterClient();

// Custom configuration
const customClient = new FederalRegisterClient({
  baseUrl: 'https://www.federalregister.gov/api/v1', // optional custom base URL
  fetch: globalThis.fetch,                          // optional custom fetch implementation
});
```

### Configuration Options (`FederalRegisterClientOptions`)

| Option | Type | Default | Description |
|---|---|---|---|
| `baseUrl` | `string` | `"https://www.federalregister.gov/api/v1"` | Canonical credential-free HTTP(S) base; trailing slashes normalized. |
| `fetch` | `typeof globalThis.fetch` | `globalThis.fetch` | Custom Fetch API implementation for environments requiring specialized HTTP transport. |
| `responseValidation` | `'typed'` or `'structural'` | typed | Default wire-domain checks; structural adds operation-aware checks. |
| `transport` | `FederalRegisterTransportPolicy` | omitted | Opt-in timeout, cancellation, explicit retry budget, response evidence and diagnostic preview. |
| `strictOptions` | `true` | true | Unknown/inherited/non-data options rejected. False retired. |
| `baseUrlPolicy` | `'strict'` | omitted | Explicit redirect and observed effective URL checks; canonical credential-free base is mandatory regardless. |
| `jsonpCallbackValidation` | `'safe'` | safe | Conservative callback grammar; never execute callbacks. |

For the exact defaults, constraints and error fidelity, see [transport reliability](TRANSPORT_RELIABILITY.md), [response validation](RESPONSE_VALIDATION.md), [observed projections](OBSERVED_PROJECTIONS.md), and [Evidence/Research](EVIDENCE_RESEARCH.md). Optional module entrypoints do not expand the 54 canonical operation inventory.

---

## Namespaces Overview

All 54 canonical operations (53 historical baseline operations + 1 post-release delta) are organized under 14 top-level client service namespaces:

| Namespace | Accessor | Operations | Description |
|---|---|---|---|
| Documents | `client.documents` | 20 operations | Published documents (10 operations) plus nested aggregations via `client.documents.facets` (10 operations). |
| Public Inspection | `client.publicInspection` | 14 operations | Pre-publication documents (9 operations) plus nested aggregations via `facets` (3 operations) and `issues.facets` (2 operations). |
| Agencies | `client.agencies` | 4 operations | Agency index, individual agency lookup, multi-lookup, and agency search suggestions. |
| Topics | `client.topics` | 2 operations | Topic catalog listing (CAP-001) and topic suggestions. |
| Sections | `client.sections` | 1 operation | Subject sections of the Federal Register. |
| Suggested Searches | `client.suggestedSearches` | 3 operations | Curated searches by topic, section, and specific query slug. |
| Holidays | `client.holidays` | 1 operation | Federal legal public holidays schedule. |
| Effective Dates | `client.effectiveDates` | 1 operation | Procedural effective date schedule and delay calculations. |
| Issues | `client.issues` | 2 operations | Table of contents for daily Federal Register issues (by date or current). |
| Images | `client.images` | 1 operation | Image metadata lookup by identifier. |
| Category Counts | `client.categoryCounts` | 2 operations | CSV reporting for document types and page count statistics. |
| Site Notifications | `client.siteNotifications` | 1 operation | System and maintenance announcements. |
| Documentation | `client.documentation` | 1 operation | Upstream OpenAPI 3.0 specification download. |
| Clippings | `client.clippings` | 1 operation | Web-owned, session-aware endpoint for user clipping folders. |

> **Architecture Note on Facet Subservices:** Rather than being standalone top-level services, aggregation endpoints are structured as nested subservices on their parent resource services:
> - `client.documents.facets` (10 facet operations)
> - `client.publicInspection.facets` (3 facet operations)
> - `client.publicInspection.issues.facets` (2 facet operations)

---

## 1. Documents Service (`client.documents`)

### `client.documents.search(params?)`
Search published Federal Register documents with structured conditions and full-text querying.

- **Wire Route:** `GET /documents`
- **Parameters:** `DocumentSearchParams` (optional)
  - `conditions?: DocumentSearchConditions` —Structured filters (e.g. `conditions.term` for full-text search, `conditions.agencies`, `conditions.publicationDate`, etc.).
  - `fields?: readonly DocumentField[]` —Requested response fields.
  - `perPage?: number` —Results per page (1..2000 SDK validation; upstream range/acceptance is separate).
  - `page?: number` —Page number (1..50).
  - `order?: DocumentOrderInput` —Sort order (`"newest"`, `"oldest"`, `"relevance"`, `"executive_order_number"`, `"proclamation_number"`, `"id"`, `"date"`).
- **Returns:** `Promise<ProjectionResult<"documents.search", P>>`; P inferred from the actual params, known selected keys optional.

```typescript
const result = await client.documents.search({
  conditions: {
    term: 'water quality',
  },
  perPage: 10,
  page: 1,
  order: 'newest',
});
```

### `client.documents.find(params)`
Retrieve a single published document by its document number.

- **Wire Route:** `GET /documents/{document_number}`
- **Parameters:** `DocumentFindParams`
  - `documentNumber: string` —Opaque document number (e.g. `"2024-01234"`).
  - `fields?: readonly DocumentField[]` —Requested response fields.
- **Returns:** `Promise<ProjectionResult<"documents.find", P>>`; P inferred from the actual params, known selected keys optional.

```typescript
const doc = await client.documents.find({
  documentNumber: '2024-01234',
  fields: ['title', 'document_number', 'publication_date', 'html_url'],
});
```

### `client.documents.findMany(params)`
Retrieve multiple published documents by document numbers. Partial success (when some documents exist and others do not) is returned in the envelope without throwing.

- **Wire Route:** `GET /documents/{document_numbers}`
- **Parameters:** `DocumentFindManyParams`
  - `documentNumbers: readonly [string, ...string[]]` —Non-empty array of document numbers.
  - `fields?: readonly DocumentField[]` —Requested response fields.
- **Returns:** `Promise<ProjectionResult<"documents.findMany", P>>`; P inferred from the actual params, known selected keys optional.

```typescript
const batch = await client.documents.findMany({
  documentNumbers: ['2024-01234', '2024-05678'],
});
// batch.results contains found documents
// batch.errors?.not_found contains missing numbers, if any
```

### `client.documents.findByCitation(params)`
Retrieve a document by its official Federal Register citation (volume and page number).

- **Wire Route:** `GET /documents/{volume}%20FR%20{page}`
- **Parameters:** `DocumentCitationFindParams`
  - `citation: FederalRegisterCitation` —Federal Register citation object (`{ volume: PositiveInteger, page: PositiveInteger }`).
  - `fields?: readonly DocumentField[]` —Requested response fields.
- **Returns:** `Promise<ProjectionResult<"documents.findByCitation", P>>`; P inferred from the actual params, known selected keys optional.

```typescript
const citation = await client.documents.findByCitation({
  citation: { volume: 89, page: 12345 },
});
```

### `client.documents.findManyByCitation(params)`
Retrieve multiple documents by citations.

- **Wire Route:** `GET /documents/{citations}`
- **Parameters:** `DocumentCitationFindManyParams`
  - `citations: NonEmptyReadonlyArray<FederalRegisterCitation>` —Non-empty list of citations (`{ volume, page }`).
  - `fields?: readonly DocumentField[]` —Requested response fields.
- **Returns:** `Promise<ProjectionResult<"documents.findManyByCitation", P>>`; P inferred from the actual params, known selected keys optional.

### `client.documents.autocomplete(params)`
Retrieve search autocomplete suggestions matching a partial term.

- **Wire Route:** `GET /documents/autocomplete-suggestions`
- **Parameters:** `DocumentAutocompleteParams`
  - `term: string` —Partial search query text.
- **Returns:** `Promise<DocumentAutocompleteSuggestion[]>`

### `client.documents.searchDetails(params?)`
Retrieve search metadata, query breakdown, and refinement suggestions for a given document search.

- **Wire Route:** `GET /documents/search-details`
- **Parameters:** `DocumentSearchDetailsParams` (optional)
- **Returns:** `Promise<DocumentSearchDetails>`

### `client.documents.findCsv(params)`
Export metadata of specified documents as raw CSV text.

- **Wire Route:** `GET /documents/{document_numbers}.csv`
- **Parameters:** `DocumentFindCsvParams`
  - `documentNumbers: readonly [string, ...string[]]` — Non-empty array of individual document identifiers. Each identifier is URL-encoded before the SDK inserts comma separators. Embedded commas, exact `.` / `..` identifiers, and malformed Unicode are rejected before dispatch.
  - `fields?: readonly DocumentField[]` — Optional field projection.
- **Returns:** `Promise<DocumentCsvText>` (string containing raw CSV data)

### `client.documents.searchCsv(params?)`
Export document search results as raw CSV text.

- **Wire Route:** `GET /documents.csv`
- **Parameters:** `DocumentSearchCsvParams` (optional)
- **Returns:** `Promise<DocumentCsvText>`

### `client.documents.searchRss(params?)`
Retrieve document search results as an RSS XML feed.

- **Wire Route:** `GET /documents.rss`
- **Parameters:** `DocumentSearchRssParams` (optional)
- **Returns:** `Promise<DocumentRssXmlText>` (string containing XML)

---

## 2. Document Facets Service (`client.documents.facets`)

Document facets return aggregation maps showing counts of documents matching conditions across various dimensions. All facet operations accept `DocumentFacetParams` (structured conditions).

| Method | Wire Route | Return Type | Description |
|---|---|---|---|
| `agency(params?)` | `GET /documents/facets/agency` | `Promise<DocumentAgencyFacetMap>` | Counts grouped by agency. |
| `topic(params?)` | `GET /documents/facets/topic` | `Promise<DocumentTopicFacetMap>` | Counts grouped by topic. |
| `section(params?)` | `GET /documents/facets/section` | `Promise<DocumentSectionFacetMap>` | Counts grouped by Federal Register section. |
| `type(params?)` | `GET /documents/facets/type` | `Promise<DocumentTypeFacetMap>` | Counts grouped by document type (`RULE`, `PRORULE`, `NOTICE`, `PRESDOCU`). |
| `subtype(params?)` | `GET /documents/facets/subtype` | `Promise<DocumentSubtypeFacetMap>` | Counts grouped by presidential document subtype. |
| `daily(params?)` | `GET /documents/facets/daily` | `Promise<DocumentDailyFacetMap>` | Daily publication count histogram. |
| `weekly(params?)` | `GET /documents/facets/weekly` | `Promise<DocumentWeeklyFacetMap>` | Weekly publication count histogram. |
| `monthly(params?)` | `GET /documents/facets/monthly` | `Promise<DocumentMonthlyFacetMap>` | Monthly publication count histogram. |
| `quarterly(params?)` | `GET /documents/facets/quarterly` | `Promise<DocumentQuarterlyFacetMap>` | Quarterly publication count histogram. |
| `yearly(params?)` | `GET /documents/facets/yearly` | `Promise<DocumentYearlyFacetMap>` | Yearly publication count histogram. |

```typescript
const agencyCounts = await client.documents.facets.agency({
  conditions: {
    publicationDate: { is: '2024-01-15' },
  },
});
```

---

## 3. Public Inspection Service (`client.publicInspection`)

Public Inspection documents are filed for public inspection prior to publication in the Federal Register.

### `client.publicInspection.search(params?)`
Search current and historical public inspection documents.

- **Wire Route:** `GET /public-inspection-documents`
- **Parameters:** `PublicInspectionSearchParams` (optional)
  - `page?: number` —Page number (1..50).
  - `perPage?: number` —Results per page (1..2000 SDK validation; upstream range/acceptance is separate).
  - `fields?: readonly PublicInspectionField[]` —Requested response fields.
  - `conditions?: PublicInspectionSearchConditions` —Structured filter conditions.
- **Returns:** `Promise<ProjectionResult<"publicInspection.search", P>>`; P inferred from the actual params, known selected keys optional.

### `client.publicInspection.availableOn(params)`
Retrieve public inspection documents available on a specific calendar date.

- **Wire Route:** `GET /public-inspection-documents?conditions[available_on]=YYYY-MM-DD`
- **Parameters:** `PublicInspectionAvailableOnParams`
  - `availableOn: IsoDateString` —Calendar date (`YYYY-MM-DD`).
  - `fields?: readonly PublicInspectionField[]` —Requested response fields.
- **Returns:** `Promise<ProjectionResult<"publicInspection.availableOn", P>>`; P inferred from the actual params, known selected keys optional.

### `client.publicInspection.current(params?)`
Retrieve the current filed public inspection documents.

- **Wire Route:** `GET /public-inspection-documents/current`
- **Parameters:** `PublicInspectionCurrentParams` (optional)
  - `fields?: readonly PublicInspectionField[]` —Requested response fields.
- **Returns:** `Promise<ProjectionResult<"publicInspection.current", P>>`; P inferred from the actual params, known selected keys optional.

### `client.publicInspection.find(params)`
Retrieve a single public inspection document by document number.

- **Wire Route:** `GET /public-inspection-documents/{document_number}`
- **Parameters:** `PublicInspectionFindParams`
  - `documentNumber: DocumentNumber` —Opaque document number string.
  - `fields?: readonly PublicInspectionField[]` —Requested response fields.
- **Returns:** `Promise<ProjectionResult<"publicInspection.find", P>>`; P inferred from the actual params, known selected keys optional.

### `client.publicInspection.findMany(params)`
Retrieve multiple public inspection documents by document numbers.

- **Wire Route:** `GET /public-inspection-documents/{document_numbers}`
- **Parameters:** `PublicInspectionFindManyParams`
  - `documentNumbers: NonEmptyReadonlyArray<DocumentNumber>` —Non-empty array of document numbers.
  - `fields?: readonly PublicInspectionField[]` —Requested response fields.
- **Returns:** `Promise<ProjectionResult<"publicInspection.findMany", P>>`; P inferred from the actual params, known selected keys optional.

### `client.publicInspection.searchDetails(params?)`
Retrieve search query breakdown and suggestions for a public inspection search.

- **Wire Route:** `GET /public-inspection-documents/search-details`
- **Parameters:** `PublicInspectionSearchDetailsParams` (optional)
  - `conditions?: PublicInspectionSearchConditions` —Structured filter conditions.
- **Returns:** `Promise<PublicInspectionSearchDetails>`

### `client.publicInspection.currentCsv(params?)`
Export current public inspection documents as CSV text.

- **Wire Route:** `GET /public-inspection-documents/current.csv`
- **Parameters:** `PublicInspectionCurrentCsvParams` (optional)
  - `fields?: readonly PublicInspectionField[]` —Requested response fields.
- **Returns:** `Promise<PublicInspectionCsvText>`

### `client.publicInspection.searchCsv(params?)`
Export public inspection search results as CSV text.

- **Wire Route:** `GET /public-inspection-documents.csv`
- **Parameters:** `PublicInspectionSearchCsvParams` (optional)
  - `conditions?: PublicInspectionSearchConditions` —Structured filter conditions.
  - `fields?: readonly PublicInspectionField[]` —Requested response fields.
- **Returns:** `Promise<PublicInspectionCsvText>`

### `client.publicInspection.searchRss(params?)`
Retrieve public inspection search results as an RSS feed.

- **Wire Route:** `GET /public-inspection-documents.rss`
- **Parameters:** `PublicInspectionSearchRssParams` (optional)
  - `conditions?: PublicInspectionSearchConditions` —Structured filter conditions.
- **Returns:** `Promise<PublicInspectionRssXmlText>`

---

## 4. Public Inspection Facets (`client.publicInspection.facets` & `issues.facets`)

### Document Facets (`client.publicInspection.facets`)

| Method | Wire Route | Return Type | Description |
|---|---|---|---|
| `type(params?)` | `GET /public-inspection-documents/facets/type` | `Promise<PublicInspectionTypeFacetMap>` | Counts by document type. |
| `agency(params?)` | `GET /public-inspection-documents/facets/agency` | `Promise<PublicInspectionAgencyIdFacetMap>` | Counts by numeric agency ID. |
| `agencies(params?)` | `GET /public-inspection-documents/facets/agencies` | `Promise<PublicInspectionAgencySlugFacetMap>` | Counts by agency text slug. |

### Issue Facets (`client.publicInspection.issues.facets`)

| Method | Wire Route | Return Type | Description |
|---|---|---|---|
| `daily(params)` | `GET /public-inspection-issues/facets/daily` | `Promise<PublicInspectionIssueDailyFacetMap>` | Daily count histogram across public inspection issues (`params: PublicInspectionIssueDailyFacetParams` required). |
| `type(params)` | `GET /public-inspection-issues/facets/type` | `Promise<PublicInspectionIssueTypeFacetMap>` | Document type breakdown across public inspection issues (`params: PublicInspectionIssueTypeFacetParams` required). |

---

## 5. Agencies Service (`client.agencies`)

### `client.agencies.list(params?)`
Retrieve the directory of federal agencies.

- **Wire Route:** `GET /agencies`
- **Parameters:** `AgencyListParams` (optional)
  - `fields?: readonly AgencyField[]` —Requested response fields.
- **Returns:** `Promise<ProjectionResult<"agencies.list", P>>`; P inferred from the actual params, known selected keys optional.

```typescript
const agencies = await client.agencies.list();
```

### `client.agencies.find(params)`
Retrieve detailed information for a single agency by slug or numeric ID.

- **Wire Route:** `GET /agencies/{idOrSlug}`
- **Parameters:** `AgencyFindParams`
  - `idOrSlug: PositiveInteger | string` —Agency identifier (e.g. `"environmental-protection-agency"` or `492`).
  - `fields?: readonly AgencyField[]` —Requested response fields.
- **Returns:** `Promise<ProjectionResult<"agencies.find", P>>`; P inferred from the actual params, known selected keys optional.

```typescript
const epa = await client.agencies.find({ idOrSlug: 'environmental-protection-agency' });
```

### `client.agencies.findMany(params)`
Retrieve multiple agencies by numeric identifiers.

- **Wire Route:** `GET /agencies/{ids}`
- **Parameters:** `AgencyFindManyParams`
  - `ids: NonEmptyReadonlyArray<PositiveInteger>` —Non-empty array of numeric agency IDs.
  - `fields?: readonly AgencyField[]` —Requested response fields.
- **Returns:** `Promise<ProjectionResult<"agencies.findMany", P>>`; P inferred from the actual params, known selected keys optional.

### `client.agencies.suggestions(params)`
Retrieve agency suggestions based on query text.

- **Wire Route:** `GET /agencies/suggestions`
- **Parameters:** `AgencySuggestionsParams`
  - `term: string` —Query term.
  - `fields?: readonly AgencyField[]` —Requested response fields.
- **Returns:** `Promise<ProjectionResult<"agencies.suggestions", P>>`; P inferred from the actual params, known selected keys optional.

---

## 6. Other Specialized Services

### Topics Service (`client.topics`)
- `list()`: `GET /topics.json` —Retrieve the complete topic catalog (CAP-001). Returns `Promise<TopicCatalogResponse>` containing curated `thesaurus` and informal `ad_hoc` topic buckets with count metadata.
- `suggestions(params)`: `GET /topics/suggestions` —Suggestions matching partial topic names. Accepts `TopicSuggestionsParams` (`term: string; fields?: readonly TopicField[]`). Returns `Promise<readonly TopicProjection<K>[]>`.

### Sections Service (`client.sections`)
- `list()`: `GET /sections` —List all subject sections of the Federal Register (e.g. Money, Environment, World). Returns `Promise<SectionMap>`.

### Suggested Searches Service (`client.suggestedSearches`)
- `list()`: `GET /suggested_searches` —List curated suggested searches. Returns `Promise<SuggestedSearchIndexMap>`.
- `listBySections(params)`: `GET /suggested_searches?conditions[sections][]=...` —List curated searches by section slug array. Accepts `SuggestedSearchSectionsParams` (`sections: readonly string[]`). Returns `Promise<SuggestedSearchIndexMap>`.
- `find(params)`: `GET /suggested_searches/{slug}` —Retrieve details for a specific suggested search. Accepts `SuggestedSearchFindParams` (`slug: string`). Returns `Promise<SuggestedSearchDetail>`.

### Holidays Service (`client.holidays`)
- `list()`: `GET /holidays` —List all official Federal legal public holidays. Returns `Promise<HolidayMap>`.

### Effective Dates Service (`client.effectiveDates`)
- `calculate(params)`: `GET /effective-dates` —Calculate procedurally delayed effective dates given start and end dates. Accepts `EffectiveDatesParams` (`startDate: IsoDateString; endDate: IsoDateString`). Returns `Promise<EffectiveDateMap>`.

### Issues Service (`client.issues`)
- `current()`: `GET /issues/current.json` —Retrieve the table of contents for the current daily Federal Register issue. Returns `Promise<IssueToc>`.
- `find(params)`: `GET /issues/{publicationDate}.json` —Retrieve table of contents for a specific issue date (`YYYY-MM-DD`). Accepts `IssueFindParams` (`publicationDate: IsoDateString`). Returns `Promise<IssueToc>`.

### Images Service (`client.images`)
- `find(params)`: `GET /images/{identifier}` —Retrieve image metadata, variants, and dimensions by image identifier. Accepts `ImageFindParams` (`identifier: string`). Returns `Promise<ImageMetadataMap>`.

### Category Counts Service (`client.categoryCounts`)
- `documentTypeCsv()`: `GET /category_counts/document_type.csv` —CSV reporting document distribution by category type. Returns `Promise<DocumentTypeCategoryCountCsvText>`.
- `pageCountCsv()`: `GET /category_counts/page_count.csv` —CSV reporting page count totals. Returns `Promise<PageCountCategoryCountCsvText>`.

### Site Notifications Service (`client.siteNotifications`)
- `find(params)`: `GET /site_notifications/{identifier}` —Retrieve site notification by identifier. Accepts `SiteNotificationFindParams` (`identifier: string`). Returns `Promise<ActiveSiteNotification | InactiveSiteNotification>`.

### Documentation Service (`client.documentation`)
- `fetchOpenApi()`: `GET /documentation` —Fetch the official OpenAPI 3.0 specification directly from FederalRegister.gov. Returns `Promise<FederalRegisterOpenApiDocument>`.

### Clippings Service (`client.clippings`)
- `current()`: `GET /clippings` —Web-owned, session-aware user clippings endpoint. Anonymous requests return an empty clipboard (verified contract); authenticated/signed-in behavior remains `AUTH_DEFERRED`. Returns `Promise<WebClippingsResponse>`.

---

## Error Hierarchy

The SDK provides a structured error hierarchy for handling request validation, HTTP transport errors, and API-specific condition payloads:

```text
Error
├── RequestValidationError                  (Client-side parameter validation failure, zero network requests)
└── FederalRegisterError                    (Base class for API-related SDK failures)
    ├── FederalRegisterHttpError<TBody>     (Non-2xx HTTP status or 2xx response body anomaly)
    │   ├── FederalRegisterStatusMessageError   ({ status, message } body from upstream)
    │   ├── FederalRegisterSearchValidationError ({ errors: { [field]: reason } })
    │   ├── FederalRegisterAgencyNotFoundError  ({ error: 404 } for missing agency)
    │   ├── FederalRegisterEffectiveDateRangeError ({ error: string } for date calc)
    │   ├── FederalRegisterEmptyJsonError       (Empty JSON {} response body)
    │   ├── FederalRegisterEmptyBodyError       (Empty body with 0 bytes)
    │   └── FederalRegisterRawResponseError     (Non-JSON, HTML 404/502, or unparseable body)
    └── PublicInspectionIssueConditionError (Operation-specific semantic 400 error in HTTP 200 payload)
```

### Error Inheritance & Semantics
- **`RequestValidationError`** extends JavaScript's built-in `Error` directly and is thrown before dispatching HTTP requests when parameter validation fails (e.g. invalid date format, out-of-range pagination, unauthorized field projection, non-array or blank string-array filter, or unrecognized request keys).
- **`FederalRegisterError`** extends `Error` as the base class for server/API errors thrown by the SDK.
- **`FederalRegisterHttpError<TBody>`** extends `FederalRegisterError` for non-2xx HTTP transport responses as well as 2xx response body anomalies (`FederalRegisterEmptyJsonError`, `FederalRegisterEmptyBodyError`, `FederalRegisterRawResponseError`), preserving `status`, `contentType`, `bodyKind`, `body`, and `rawText`.
- **`FederalRegisterRawResponseError`** is thrown when the upstream server returns non-JSON content (such as HTML 404 pages for missing resources or gateway error pages) or unparseable non-JSON text. Structured error types (like `FederalRegisterAgencyNotFoundError`) apply only when upstream provides the corresponding structured JSON payload.
- **`PublicInspectionIssueConditionError`** extends `FederalRegisterError` directly (not `FederalRegisterHttpError`). It represents the operation-specific Public Inspection Issue semantic error path where HTTP 200 may contain a body with status 400 semantics.
- **Raw Network Transport Errors:** Native network failures from the underlying `fetch` implementation (e.g. `TypeError: Failed to fetch` or network connection loss) propagate directly from `fetch` without being wrapped into `FederalRegisterError`.

### Inspecting Errors

```typescript
import {
  FederalRegisterClient,
  RequestValidationError,
  FederalRegisterError,
  FederalRegisterSearchValidationError,
  FederalRegisterRawResponseError,
  FederalRegisterHttpError,
} from 'federal-register-ts';

const client = new FederalRegisterClient();

try {
  await client.documents.search({
    conditions: { term: 'clean energy' },
    page: 100, // Client validation rejects page > 50 before sending request
  });
} catch (err) {
  if (err instanceof RequestValidationError) {
    console.error('Client-side parameter validation failed:', err.message, err.field, err.value);
  } else if (err instanceof FederalRegisterSearchValidationError) {
    console.error('Upstream search validation errors:', err.body?.errors);
  } else if (err instanceof FederalRegisterRawResponseError) {
    console.error(`Upstream raw/HTML error (${err.status}):`, err.rawText);
  } else if (err instanceof FederalRegisterHttpError) {
    console.error(`HTTP status ${err.status}:`, err.rawText);
  } else if (err instanceof FederalRegisterError) {
    console.error('General SDK error:', err.message);
  }
}
```

---

## JSONP Companion Methods & Route-Dependent Behavior

All companion methods with the `*Jsonp` suffix (e.g. `client.documents.searchJsonp`, `client.agencies.listJsonp`) accept a required `callback` parameter:

```typescript
const jsonpResult = await client.documents.searchJsonp({
  conditions: { term: 'environment' },
  callback: 'handleResults',
});
```

> **Important Route Behavior Note:** As verified by comprehensive public sweep, upstream FederalRegister.gov JSONP behavior is route-dependent across endpoints:
> - **Wrapped Callback (19 endpoints):** Returns JavaScript function invocation `callback({...});`.
> - **Bare JSON (6 endpoints):** Returns raw JSON text regardless of the callback query parameter.
> - **Upstream Error (4 endpoints):** Certain endpoints return HTTP 405 or non-JSON errors under JSONP requests.
>
> The SDK preserves raw server response text via `JsonpText` (`string`) without fabricating artificial client-side wrapper layers.


## 2.0 candidate: public interfaces and compatibility
Root infers actual requested fields; all known present JSON types validated by default. Explicit rawResponses(client).request(operation, params) returns unknown JSON or text string without bypassing request or transport safety. Existing documented dist subpaths are compatible aliases; canonical imports use /projections, /validation, /reliability, /evidence and /research. See [migration](MIGRATION_2_0.md), [response validation](RESPONSE_VALIDATION.md), [transport](TRANSPORT_RELIABILITY.md), and [contract](V2_CONTRACT.md). Provider limits, feature availability, and legal validity are not inferred. No new canonical operations or deep cursor capability.

## Complete operation dispatch inventory (98)

All canonical and JSONP methods are available as listed. Raw return is unknown JSON or decoded string; the normal method uses the typed or text contract. Exact request parameters are defined by installed declarations and validated serializers. No new endpoint is implied.

| Operation | Response class | Raw return |
|---|---|---|
| `agencies.find` | json | unknown |
| `agencies.findJsonp` | jsonp | string |
| `agencies.findMany` | json | unknown |
| `agencies.findManyJsonp` | jsonp | string |
| `agencies.list` | json | unknown |
| `agencies.listJsonp` | jsonp | string |
| `agencies.suggestions` | json | unknown |
| `agencies.suggestionsJsonp` | jsonp | string |
| `categoryCounts.documentTypeCsv` | csv | string |
| `categoryCounts.pageCountCsv` | csv | string |
| `clippings.current` | json | unknown |
| `documentation.fetchOpenApi` | json | unknown |
| `documentation.fetchOpenApiJsonp` | jsonp | string |
| `documents.autocomplete` | json | unknown |
| `documents.autocompleteJsonp` | jsonp | string |
| `documents.facets.agency` | json | unknown |
| `documents.facets.agencyJsonp` | jsonp | string |
| `documents.facets.daily` | json | unknown |
| `documents.facets.dailyJsonp` | jsonp | string |
| `documents.facets.monthly` | json | unknown |
| `documents.facets.monthlyJsonp` | jsonp | string |
| `documents.facets.quarterly` | json | unknown |
| `documents.facets.quarterlyJsonp` | jsonp | string |
| `documents.facets.section` | json | unknown |
| `documents.facets.sectionJsonp` | jsonp | string |
| `documents.facets.subtype` | json | unknown |
| `documents.facets.subtypeJsonp` | jsonp | string |
| `documents.facets.topic` | json | unknown |
| `documents.facets.topicJsonp` | jsonp | string |
| `documents.facets.type` | json | unknown |
| `documents.facets.typeJsonp` | jsonp | string |
| `documents.facets.weekly` | json | unknown |
| `documents.facets.weeklyJsonp` | jsonp | string |
| `documents.facets.yearly` | json | unknown |
| `documents.facets.yearlyJsonp` | jsonp | string |
| `documents.find` | json | unknown |
| `documents.findByCitation` | json | unknown |
| `documents.findByCitationJsonp` | jsonp | string |
| `documents.findCsv` | csv | string |
| `documents.findJsonp` | jsonp | string |
| `documents.findMany` | json | unknown |
| `documents.findManyByCitation` | json | unknown |
| `documents.findManyByCitationJsonp` | jsonp | string |
| `documents.findManyJsonp` | jsonp | string |
| `documents.search` | json | unknown |
| `documents.searchCsv` | csv | string |
| `documents.searchDetails` | json | unknown |
| `documents.searchDetailsJsonp` | jsonp | string |
| `documents.searchJsonp` | jsonp | string |
| `documents.searchRss` | rss | string |
| `effectiveDates.calculate` | json | unknown |
| `effectiveDates.calculateJsonp` | jsonp | string |
| `holidays.list` | json | unknown |
| `holidays.listJsonp` | jsonp | string |
| `images.find` | json | unknown |
| `images.findJsonp` | jsonp | string |
| `issues.current` | json | unknown |
| `issues.currentJsonp` | jsonp | string |
| `issues.find` | json | unknown |
| `issues.findJsonp` | jsonp | string |
| `publicInspection.availableOn` | json | unknown |
| `publicInspection.availableOnJsonp` | jsonp | string |
| `publicInspection.current` | json | unknown |
| `publicInspection.currentCsv` | csv | string |
| `publicInspection.currentJsonp` | jsonp | string |
| `publicInspection.facets.agencies` | json | unknown |
| `publicInspection.facets.agenciesJsonp` | jsonp | string |
| `publicInspection.facets.agency` | json | unknown |
| `publicInspection.facets.agencyJsonp` | jsonp | string |
| `publicInspection.facets.type` | json | unknown |
| `publicInspection.facets.typeJsonp` | jsonp | string |
| `publicInspection.find` | json | unknown |
| `publicInspection.findJsonp` | jsonp | string |
| `publicInspection.findMany` | json | unknown |
| `publicInspection.findManyJsonp` | jsonp | string |
| `publicInspection.issues.facets.daily` | json | unknown |
| `publicInspection.issues.facets.dailyJsonp` | jsonp | string |
| `publicInspection.issues.facets.type` | json | unknown |
| `publicInspection.issues.facets.typeJsonp` | jsonp | string |
| `publicInspection.search` | json | unknown |
| `publicInspection.searchCsv` | csv | string |
| `publicInspection.searchDetails` | json | unknown |
| `publicInspection.searchDetailsJsonp` | jsonp | string |
| `publicInspection.searchJsonp` | jsonp | string |
| `publicInspection.searchRss` | rss | string |
| `sections.list` | json | unknown |
| `sections.listJsonp` | jsonp | string |
| `siteNotifications.find` | json | unknown |
| `siteNotifications.findJsonp` | jsonp | string |
| `suggestedSearches.find` | json | unknown |
| `suggestedSearches.findJsonp` | jsonp | string |
| `suggestedSearches.list` | json | unknown |
| `suggestedSearches.listBySections` | json | unknown |
| `suggestedSearches.listBySectionsJsonp` | jsonp | string |
| `suggestedSearches.listJsonp` | jsonp | string |
| `topics.list` | json | unknown |
| `topics.suggestions` | json | unknown |
| `topics.suggestionsJsonp` | jsonp | string |
