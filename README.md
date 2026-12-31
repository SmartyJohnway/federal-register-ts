# federal-register-ts

[![CI](https://github.com/SmartyJohnway/federal-register-ts/actions/workflows/ci.yml/badge.svg)](https://github.com/SmartyJohnway/federal-register-ts/actions/workflows/ci.yml)
[![License: MIT](https://img.shields.io/badge/License-MIT-yellow.svg)](https://opensource.org/licenses/MIT)

Independent TypeScript SDK for the [FederalRegister.gov](https://www.federalregister.gov) API.

> **Disclaimer:** This project is an independent open-source library and is **not** endorsed by, maintained by, or officially affiliated with the National Archives and Records Administration (NARA), the Office of the Federal Register (OFR), or the United States Government.

## Live Demo

Interactive browser showcase and API developer workbench (separate deployment, not proof of the installed SDK version):

👉 **[https://federal-register-ts.netlify.app](https://federal-register-ts.netlify.app)**

---

## Installation

This package documentation targets exact version `2.1.0`. This additive version makes no claim of registry publication merely by appearing in source or package documentation. The [2.0.1 release](https://github.com/SmartyJohnway/federal-register-ts/releases/tag/v2.0.1) is the previous stable baseline. If upgrading from 1.x, read the [migration guide](docs/MIGRATION_2_0.md) first.

```bash
npm install federal-register-ts@2.1.0
```

For independent qualification, obtain the exact reviewed tarball and verify its SHA-256 against the qualification receipt before installing:

```bash
npm install --ignore-scripts ./federal-register-ts-2.1.0.tgz
node -p "require('federal-register-ts/package.json').version"
```

Registry availability is checked independently of the source tree or package documentation. The verified public 2.0.1 tarball is 229,817 bytes, SHA256 `9cf25338154f6dbf7420be37ee4d7de400160b334b69d3416c823ecd74e1e7b1`; 332 dist files are byte-identical to 2.0.0. This version does not alter the historical published baseline tarball. Confirm registry availability before installing by version. Use the exact version above, not an unpinned dist-tag, for reproducibility. Verify the installed version and artifact digest against its release receipt; a mutable dist-tag is not reproducible qualification. To inspect public tags without installing, use `npm view federal-register-ts dist-tags --json`. For another version, consult its own package-bundled documentation.

---

## Production guidance

For production use, see the [Production Guide](docs/PRODUCTION_GUIDE.md) for an explicit bounded client, paced serial retrieval, 429/503 diagnostics, agency ID reconciliation, and honest search coverage. These are application-level patterns, not SDK default behavior. Both language guides are included in this exact package. See [繁體中文生產指引](docs/PRODUCTION_GUIDE.zh-TW.md).

## Discovery and adoption (2.1)

The optional `federal-register-ts/discovery` subpath provides four synchronous pure helpers for PI response analysis, citation parsing and page-range grouping, and caller-provided agency catalog search. It makes no network requests or implicit fallback and keeps the existing Core APIs unchanged. See [Discovery](docs/DISCOVERY.md) and [繁體中文](docs/DISCOVERY.zh-TW.md).

## Key Features

- **Governed Capability Parity:** Coverage across the historical frozen 120-capability baseline (`r2_07_oracle_120.json`, 120/120 records immutable) and validated post-release capability extensions (CAP-001 Topic Catalog `client.topics.list()`, totaling 54 canonical operations across 14 namespaces). Note: E-CAP-001 three Document field names are admitted in 2.0 (direct raw proof for documents.find; other routes retain provider-dependent bounds); E-CAP-002 search_after_cursor remains deferred. Complete upstream parity is not claimed.
- **Typed Request & Response Contracts:** Root methods infer selected fields, distinguish absent/null/unknown and validate known present JSON domains by default. Use rawResponses explicitly for unvalidated JSON content (unknown).
- **Correct Search Semantics:** Strict adherence to upstream OpenSearch query semantics, preserving canonical `conditions[term]` search, same-field OR, and cross-field AND filtering.
- **Multi-Lookup Partial Success:** Tolerant multi-document lookup handling where existing items resolve cleanly and missing IDs are safely returned in `errors.not_found`.
- **Structured Error Hierarchy:** Client validation throws `RequestValidationError` (extending `Error` directly). HTTP errors preserve status and response-body evidence in the `FederalRegisterError` family. An upstream HTML 404 may be a `FederalRegisterRawResponseError`; specialized classes require their matching response shapes. HTTP 404 alone does not establish a resource's legal or semantic absence. See the API Reference for error and native fetch behavior.
- **JSONP Companion Methods:** 44 of 54 canonical operations support JSONP companion methods (`*Jsonp`); the 10 excluded operations are CSV, RSS, `clippings.current`, and `topics.list`. JSONP methods return raw strings, never execute them; opt-in structural validation checks the matching wrapper and JSON before returning the string.
- **Reliability and evidence:** Explicit transport policies retain opt-in timeouts, retries and byte limits (configure limits for untrusted sources); Evidence V1 and Research remain separate. The 2.0 default rejects unknown options, noncanonical/credentialed base URLs and unsafe JSONP callbacks. See [usage](docs/USAGE.md) and [migration](docs/MIGRATION_2_0.md).
- **Modern Runtime Support:** Node.js 22 LTS and 24 LTS are the supported CI matrix. TypeScript compatibility is tested at exact compiler points `5.0.4` through `7.0.2`.

---

## 2.0 compatibility notes
This major version corrects the legacy false type guarantees without converting government values. Known and unknown fields are distinct, JSON return contracts are checked by default, and raw text remains text. The 1.2.0 line is the migration baseline; check the registry for current release availability.
See [migration guide](docs/MIGRATION_2_0.md), [contract](docs/V2_CONTRACT.md) and [response validation](docs/RESPONSE_VALIDATION.md). The optional HTTP classifier is isHttpNotFound in federal-register-ts/reliability; it does not prove semantic absence.

## Quick Start

### Installation & Client Creation

```typescript
import { FederalRegisterClient } from 'federal-register-ts';

// Connect to default endpoint (https://www.federalregister.gov/api/v1)
const client = new FederalRegisterClient();
```

### Searching Published Documents

Full-text queries are always provided via `conditions.term`:

```typescript
import { FederalRegisterClient } from 'federal-register-ts';

const client = new FederalRegisterClient();

async function run() {
  const results = await client.documents.search({
    conditions: {
      term: 'renewable energy',
      types: ['RULE', 'PRORULE'],
      publicationDate: { gte: '2024-01-01' },
    },
    perPage: 10,
    page: 1,
    order: 'newest',
  });

  console.log(`Found ${results.count} documents matching query.`);
  if (results.results) {
    for (const doc of results.results) {
      console.log(`- [${doc.document_number}] ${doc.title}`);
    }
  }
}

run();
```

### Retrieving a Document by Document Number

```typescript
import { FederalRegisterClient } from 'federal-register-ts';

const client = new FederalRegisterClient();

async function getDocument() {
  const doc = await client.documents.find({
    documentNumber: '2024-01234',
    fields: ['title', 'document_number', 'publication_date', 'html_url'],
  });

  console.log('Title:', doc.title);
  console.log('URL:', doc.html_url);
}
```

### Listing the Topic Catalog (CAP-001)

```typescript
import { FederalRegisterClient } from 'federal-register-ts';

const client = new FederalRegisterClient();

async function getTopics() {
  const catalog = await client.topics.list();
  console.log(`Thesaurus topics: ${catalog.results?.thesaurus?.length}`);
  console.log(`Ad-hoc topics: ${catalog.results?.ad_hoc?.length}`);
}
```

---

## 14 Operation Namespaces Overview

All 54 canonical operations (53 historical baseline operations + 1 post-release capability delta CAP-001) are accessible via 14 top-level client namespaces:

| Namespace | Accessor | Primary Capabilities | Example Methods |
|---|---|---|---|
| Documents | `client.documents` (with nested `client.documents.facets`) | Published document search, show, batch, citation lookup, CSV, RSS, and aggregations | `search`, `find`, `findMany`, `findByCitation`, `facets.agency`, `facets.daily` |
| Public Inspection | `client.publicInspection` (with nested `facets` and `issues.facets`) | Pre-publication documents filed for inspection, date lookup, CSV, RSS, and aggregations | `search`, `availableOn`, `current`, `facets.type`, `issues.facets.daily` |
| Agencies | `client.agencies` | Directory of federal agencies, single lookup, multi-lookup, suggestions | `list`, `find`, `findMany`, `suggestions` |
| Topics | `client.topics` | Topic catalog listing and search suggestions | `list`, `suggestions` |
| Sections | `client.sections` | Subject section listings | `list` |
| Suggested Searches | `client.suggestedSearches` | Curated searches by topic and section | `list`, `listBySections`, `find` |
| Holidays | `client.holidays` | Federal public legal holidays calendar | `list` |
| Effective Dates | `client.effectiveDates` | Procedural delayed effective date calculation | `calculate` |
| Issues | `client.issues` | Daily table of contents (current or historical) | `current`, `find` |
| Images | `client.images` | Document image metadata and dimensions | `find` |
| Category Counts | `client.categoryCounts` | Category and page-count statistical CSV exports | `documentTypeCsv`, `pageCountCsv` |
| Site Notifications | `client.siteNotifications` | System maintenance and API service notifications | `find` |
| Documentation | `client.documentation` | Direct download of upstream OpenAPI specification | `fetchOpenApi` |
| Clippings | `client.clippings` | User clipping folders (web-owned, session-aware) | `current` |

> **Note on Facet Subservices:** Aggregations for published and public inspection documents are implemented as nested subservices (`client.documents.facets`, `client.publicInspection.facets`, and `client.publicInspection.issues.facets`) under their parent resource namespaces, rather than separate top-level namespaces.

---

## Search Semantics & Safety (P0)

1. **Full-Text vs. Filters:** Full-text search occurs in `conditions.term` via OpenSearch `simple_query_string`. Structured filters (e.g. `agency_ids`, `type`, `publication_date`) are evaluated as structured filter clauses.
2. **OpenSearch Query Syntax:** Textual words `AND`, `OR`, `NOT` are **not** promoted to Boolean operator tokens by Federal Register preprocessing. Syntax relies on whitespace (default AND), `&` (rewritten to `+`), `|` (OR), unary `-` (exclusion), and `()` (grouping).
3. **Structured Boolean Logic:**
   - Multi-values in the *same* structured filter evaluate as **logical OR** (e.g. `agency_ids: [492, 468]` matches EPA *or* Forest Service via OpenSearch `terms`).
   - Distinct filters combine as **logical AND** (e.g. `agency_ids` *and* `type` *and* `publication_date` via OpenSearch `bool.filter`).
4. **No Top-Level `term`:** Top-level `term` is a noncanonical / historical downstream form. Always use `conditions.term`.
5. **Pagination Limits:** Ordinary SDK searches enforce `page` 1–50 and `perPage` 1–2000; those upper limits are SDK validation bounds, not freshly verified provider limits. Partition queries using publication date ranges when needed and use bounded Research to follow qualifying provider next links; completeness is never assumed.

For detailed search behavior, see [docs/SEARCH.md](docs/SEARCH.md).

---

## Compatibility

- **Node.js:** Required in CI on Node.js 22 LTS (Maintenance) and 24 LTS (Active) on `ubuntu-latest`. (Node.js 20 is an EOL historical technical-pass observation, not a supported prerequisite).
- **TypeScript:** Qualification targets exact compiler versions `5.0.4`, `5.2.2`, `5.4.5`, `5.6.3`, `5.9.3`, `6.0.3`, and `7.0.2`.
- **Module Format:** Distributed as a CommonJS library (`"main": "dist/index.js"`). For Node.js ESM applications, the verified interoperability pattern is default import followed by destructuring:
  ```javascript
  import federalRegisterPkg from 'federal-register-ts';
  const { FederalRegisterClient } = federalRegisterPkg;
  ```
  Note that compiling TypeScript named imports does not constitute runtime proof of named export resolution in native Node.js ESM. No native ESM dual-packaging is claimed.

For complete runtime details, see [docs/COMPATIBILITY.md](docs/COMPATIBILITY.md).

---

## Documentation Index

- **[API Reference](docs/API_REFERENCE.md):** Complete reference for all 14 namespaces and 54 canonical operations.
- **[Governed Capabilities Matrix](docs/CAPABILITIES.md):** Complete 120-capability registry.
- **[Search Semantics Guide](docs/SEARCH.md):** Search logic, query syntax, and parameter serialization.
- **[Usage Guide](docs/USAGE.md):** Practical code examples.
- **[Compatibility Guide](docs/COMPATIBILITY.md):** Supported environments and compiler versions.
- **[Project repository](https://github.com/SmartyJohnway/federal-register-ts):** Contribution and issue tracking (repository state may differ from this installed version).

---

## Development

```bash
# Build TypeScript
npm run build

# Run unit tests
npm test

# Run CI test suite (in band)
npm run test:ci

# Run typecheck
npm run typecheck
```

---

## License

[MIT](LICENSE) © 2025 SmartyJohnway

### Request path safety (1.1.1)

SDK-built lookup routes encode each opaque identifier independently. Exact dot segments (`.` and `..`), malformed Unicode, and commas inside an individual multi-lookup identifier are rejected before fetch as `RequestValidationError`. Valid existing single identifiers and query serialization are unchanged; slash, question mark, hash and literal percent are encoded as data. Custom `baseUrl` must not contain query or fragment delimiters, including empty `?` or `#`. This does not change the documented opaque navigation contract or promise upstream acceptance of arbitrary identifiers.
