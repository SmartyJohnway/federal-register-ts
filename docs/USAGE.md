# Federal Register TypeScript SDK — Usage Guide

This guide illustrates real-world usage patterns for `federal-register-ts`, an independent TypeScript client for the FederalRegister.gov API.

---

## 1. Quick Start

### Installation

```bash
npm install --ignore-scripts ./federal-register-ts-1.2.0.tgz
```

### Creating a Client

All operations are accessed through `FederalRegisterClient`:

```typescript
import { FederalRegisterClient } from 'federal-register-ts';

const client = new FederalRegisterClient();
```

---

## 2. Searching Documents

Full-text queries and structured filters are passed via the `conditions` object.

```typescript
import { FederalRegisterClient } from 'federal-register-ts';

const client = new FederalRegisterClient();

async function searchEnvironmentalRules() {
  const response = await client.documents.search({
    conditions: {
      term: 'clean air',
      types: ['RULE', 'PRORULE'],
      publicationDate: { gte: '2024-01-01' },
    },
    perPage: 10,
    page: 1,
    order: 'newest',
  });

  console.log(`Total matching documents: ${response.count}`);
  if ('results' in response) {
    for (const doc of response.results) {
      console.log(`- [${doc.document_number}] ${doc.title} (${doc.publication_date})`);
    }
  }
}
```

---

## 3. Retrieving Documents

### Single Document by Document Number
```typescript
import { FederalRegisterClient } from 'federal-register-ts';

const client = new FederalRegisterClient();

async function getDocument() {
  const doc = await client.documents.find({
    documentNumber: '2024-01234',
    fields: ['title', 'document_number', 'publication_date', 'html_url', 'agency_names'],
  });

  console.log('Title:', doc.title);
  console.log('URL:', doc.html_url);
}
```

### Multiple Documents with Partial Success Handling
When looking up multiple documents, any non-existent document numbers are returned in the `errors.not_found` array rather than aborting the request:

```typescript
import { FederalRegisterClient } from 'federal-register-ts';

const client = new FederalRegisterClient();

async function getBatch() {
  const batch = await client.documents.findMany({
    documentNumbers: ['2024-01234', 'invalid-doc-number'],
  });

  console.log(`Found ${batch.count} documents.`);
  for (const doc of batch.results) {
    console.log(`Found: ${doc.document_number}`);
  }

  if (batch.errors?.not_found) {
    console.warn('Not found:', batch.errors.not_found);
  }
}
```

### Citation Lookup
Retrieve documents by official Federal Register volume and page number:

```typescript
import { FederalRegisterClient } from 'federal-register-ts';

const client = new FederalRegisterClient();

async function getCitation() {
  const lookup = await client.documents.findByCitation({
    citation: { volume: 89, page: 12345 },
  });

  for (const doc of lookup.results) {
    console.log(`Citation result: ${doc.title}`);
  }
}
```

---

## 4. Working with Facets & Aggregations

Facets provide real-time aggregation counts without needing to paginate through all documents.

```typescript
import { FederalRegisterClient } from 'federal-register-ts';

const client = new FederalRegisterClient();

async function getAgencyCounts() {
  // Breakdown of 2024 documents by publishing agency
  const counts = await client.documents.facets.agency({
    conditions: {
      publicationDate: { gte: '2024-01-01', lte: '2024-12-31' },
    },
  });

  for (const [agencySlug, entry] of Object.entries(counts)) {
    console.log(`${agencySlug} (${entry.name}): ${entry.count} documents`);
  }
}
```

---

## 5. Public Inspection Documents (Pre-Publication)

Public Inspection documents are filed with the Office of the Federal Register and available for public review prior to official daily publication:

```typescript
import { FederalRegisterClient } from 'federal-register-ts';

const client = new FederalRegisterClient();

async function checkCurrentPublicInspection() {
  const current = await client.publicInspection.current();

  console.log(`Filed for inspection: ${current.count} documents`);
  if ('results' in current) {
    for (const doc of current.results) {
      console.log(`- [${doc.document_number}] ${doc.title}`);
    }
  }
}
```

---

## 6. Federal Agencies Directory

```typescript
import { FederalRegisterClient } from 'federal-register-ts';

const client = new FederalRegisterClient();

async function listAgencies() {
  const agencies = await client.agencies.list();

  console.log(`Loaded ${agencies.length} federal agencies.`);
  const epa = agencies.find(a => a.slug === 'environmental-protection-agency');
  if (epa) {
    console.log(`EPA ID: ${epa.id}, Website: ${epa.url}`);
  }
}
```

---

## 7. Error Handling

Structured error classes enable granular handling:

```typescript
import {
  FederalRegisterClient,
  FederalRegisterSearchValidationError,
  FederalRegisterAgencyNotFoundError,
  FederalRegisterHttpError,
  FederalRegisterError,
} from 'federal-register-ts';

const client = new FederalRegisterClient();

async function safeSearch() {
  try {
    const results = await client.documents.search({
      conditions: {
        term: 'energy',
      },
    });
    console.log('Results:', results.count);
  } catch (err) {
    if (err instanceof FederalRegisterSearchValidationError) {
      console.error('Invalid search parameters:', err.body?.errors);
    } else if (err instanceof FederalRegisterAgencyNotFoundError) {
      console.error('Agency does not exist.');
    } else if (err instanceof FederalRegisterHttpError) {
      console.error(`HTTP ${err.status}:`, err.rawText);
    } else if (err instanceof FederalRegisterError) {
      console.error('SDK Error:', err.message);
    }
  }
}
```


## Optional 1.2 interfaces
Existing clients continue with the original runtime and explicit generic type contract. For new source-traceable work, use [observed projections](OBSERVED_PROJECTIONS.md), [structural validation](RESPONSE_VALIDATION.md), [transport reliability](TRANSPORT_RELIABILITY.md), and [Evidence/Research](EVIDENCE_RESEARCH.md). These interfaces are opt-in deep entrypoints; absent projected fields are optional, not invented nulls. 404 classification does not establish semantic absence; automatically retry only explicit 429/503 budgets. This guide targets 1.2.0. Use the exact verified tarball for qualification or pin npm install federal-register-ts@1.2.0 after confirming registry availability; inspect dist-tags and the exact release receipt. The legacy CFR part and default projection declarations remain known type defects retained for compatibility: use observed projections for new work. A separate major migration is planned.

### URL credentials and legacy JSONP boundary

Use a credential-free HTTP(S) `baseUrl`. Do not place credentials or secrets in URLs: a caller-supplied legacy fetch may receive URL userinfo unchanged, standard Fetch/Request rejects such a URL, and caller logs/legacy raw error properties are not guaranteed redacted. Use a caller-controlled fetch for specialized authentication; Evidence redaction is not a general log sanitizer. Research rejects userinfo before calling fetch. Legacy JSONP methods return the unparsed, unvalidated raw string and never execute it. Opt-in `responseValidation: "structural"` validates matching callback wrapper, JSON and documented response structure while still returning a string. `jsonpCallbackValidation: "safe"` separately validates the requested callback name. Never execute or eval upstream JSONP.

RC.3 hardening controls and optional error imports are explained in [Transport reliability](TRANSPORT_RELIABILITY.md). For source-traceable field typing, use [observed projections](OBSERVED_PROJECTIONS.md), including provider CFR part string/number/null and optional returned fields.
