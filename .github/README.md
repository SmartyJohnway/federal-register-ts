# Federal Register TS

[![npm](https://img.shields.io/npm/v/federal-register-ts/latest)](https://www.npmjs.com/package/federal-register-ts)
[![CI](https://github.com/SmartyJohnway/federal-register-ts/actions/workflows/ci.yml/badge.svg?branch=main)](https://github.com/SmartyJohnway/federal-register-ts/actions/workflows/ci.yml)
[![License: MIT](https://img.shields.io/badge/License-MIT-yellow.svg)](https://opensource.org/licenses/MIT)

A **zero-runtime-dependency TypeScript SDK** for the [FederalRegister.gov API](https://www.federalregister.gov). Search published documents, monitor public inspection, retrieve official document metadata and build repeatable regulatory-data workflows in Node.js.

> Independent open-source library. Not affiliated with or endorsed by NARA, OFR or the U.S. government. API observations and SDK-derived results are not legal advice or proof of regulatory completeness.

## Start here

| What you need | Where to start |
| --- | --- |
| Install for production | [Stable v1.2.0](https://www.npmjs.com/package/federal-register-ts/v/1.2.0) |
| Learn the API | [Quick Start](#quick-start) · [API Reference](https://github.com/SmartyJohnway/federal-register-ts/blob/v1.2.0/docs/API_REFERENCE.md) |
| Explore the API in a browser | [Live Showcase](https://federal-register-ts.netlify.app) |
| Learn the 1.2 optional interfaces | [1.2 version and migration guide](https://github.com/SmartyJohnway/federal-register-ts/blob/main/docs/VERSION_GUIDE.md) |
| See release history | [Changelog](https://github.com/SmartyJohnway/federal-register-ts/blob/main/docs/CHANGELOG.md) · [GitHub Releases](https://github.com/SmartyJohnway/federal-register-ts/releases) |

## Install

```bash
npm install federal-register-ts
# Reproducible production studies (pin the version):
npm install federal-register-ts@1.2.0
# Reproduce the historical prerelease:
npm install federal-register-ts@1.2.0-rc.3
```

As of 2026-12-31, npm `latest` is **1.2.0** (Reliability & Evidence). The historical preview **1.2.0-rc.3** remains published under npm `rc`. Pin exact versions for reproducibility; check live tags with `npm view federal-register-ts dist-tags --json`.

[Release notes for 1.2.0](https://github.com/SmartyJohnway/federal-register-ts/releases/tag/v1.2.0) · [1.1.1 release](https://github.com/SmartyJohnway/federal-register-ts/releases/tag/v1.1.1) · [Historical RC.3 prerelease](https://github.com/SmartyJohnway/federal-register-ts/releases/tag/v1.2.0-rc.3)

## Quick Start

Search published notices and rules by full text and structured filters:

```typescript
import { FederalRegisterClient } from 'federal-register-ts';

const client = new FederalRegisterClient();

async function main() {
  const response = await client.documents.search({
    conditions: {
      term: 'steel',
      types: ['RULE', 'PRORULE'],
      publicationDate: { gte: '2024-01-01' },
    },
    perPage: 10,
    page: 1,
    order: 'newest',
  });

  console.log('Reported matches:', response.count);
  if ('results' in response) {
    for (const doc of response.results) {
      console.log(doc.document_number, doc.title);
    }
  }
}
main().catch(console.error);
```

Retrieve a document with a known document number (inside an async function):

```typescript
const doc = await client.documents.find({
  documentNumber: '2025-12407',
  fields: ['document_number', 'title', 'publication_date', 'html_url'],
});
console.log(doc.title, doc.html_url); // inspect actual returned fields
```

The SDK preserves upstream results; requested fields can be missing. A search count is a provider-reported count, not proof of exhaustive retrieval. For query syntax and detailed limits see the [Search Guide](https://github.com/SmartyJohnway/federal-register-ts/blob/v1.2.0/docs/SEARCH.md).

## What the SDK does

| Capability | Client APIs |
| --- | --- |
| Published documents | `documents`, including search, single/batch lookup, citation, CSV/RSS, nested facets |
| Public inspection | `publicInspection`, filed documents, dates, CSV/RSS and nested facets |
| Agency / topic directories | `agencies`, `topics`, `sections`, `suggestedSearches` |
| Daily issues / dates | `issues`, `holidays`, `effectiveDates` |
| Supporting data | `images`, `categoryCounts`, `siteNotifications`, `documentation`, `clippings` |

54 canonical operations in 14 top-level namespaces; 44 JSONP companion methods. The 120-entry historical capability registry is a traceable engineering baseline, not 120 independent API endpoints or a claim of complete current upstream parity. See [Capabilities](https://github.com/SmartyJohnway/federal-register-ts/blob/v1.2.0/docs/CAPABILITIES.md).

## Architecture and version boundary

```mermaid
flowchart TB
    A[Your Node.js / TypeScript application] --> B[SDK Core - stable contract]
    B --> C[FederalRegister.gov API]
    A -. opt-in 1.2 .-> D[Projections / validation / reliability]
    A -. opt-in 1.2 .-> E[Evidence V1 / bounded document research]
    D --> B
    E --> B
    E --> C
```

Stable Core: canonical requests, typed responses, partial batch results, structured errors and safe generated lookup paths. The 1.1.1 release closes dynamic URL path and delimiter boundaries while preserving valid input behavior.

1.2.0 adds optional observed projections, structural response checks, timeout/cancellation/retry controls and an independent Evidence/Research interface. It does not make Research a mandatory Core dependency. See the [1.2 version guide](https://github.com/SmartyJohnway/federal-register-ts/blob/main/docs/VERSION_GUIDE.md) for exact scopes and limitations.

1.2.0 inherits RC.3 hardening for malformed and inherited request data, numeric and Unicode boundaries, HTTP-date retry handling, URL diagnostics and Evidence admission. Optional strict base URL and encoded-request/decoded-response byte limits give explicit resource controls, not a process-memory guarantee.

The legacy root CFR part declaration is known to be narrower than observed wire data; historical default projections can omit declared fields or return undeclared fields. Use the [observed projections](https://github.com/SmartyJohnway/federal-register-ts/blob/v1.2.0/docs/OBSERVED_PROJECTIONS.md) for conservative field access. This known defect is retained in 1.2.0 for compatibility; the planned 2.0 wire/type contract audit addresses it. No major publication date is promised.

1.2.0 qualification: 1,884 regression tests per runtime, seven TypeScript compiler versions, installed consumers, exact Windows/Linux package identity, and unchanged runtime/declaration files compared with RC.3. [Main CI](https://github.com/SmartyJohnway/federal-register-ts/actions/runs/52881672046) · [Protected release](https://github.com/SmartyJohnway/federal-register-ts/actions/runs/52881856999). An external stable-install review reported 31 PASS / 0 FAIL / 3 OBSERVE and strict TypeScript counterexamples; raw scripts were not independently replayed in this review. Qualification remains bounded by tested contracts.

## Runtime and compatibility

- Tested Node.js **22 and 24**, with seven exact TypeScript compiler points (5.0.4, 5.2.2, 5.4.5, 5.6.3, 5.9.3, 6.0.3, 7.0.2).
- CommonJS distribution; the verified native Node ESM pattern is default import and destructuring:
  ```javascript
  import pkg from 'federal-register-ts';
  const { FederalRegisterClient } = pkg;
  ```
- No runtime dependencies. No native dual ESM package is claimed.

[Compatibility Guide](https://github.com/SmartyJohnway/federal-register-ts/blob/v1.2.0/docs/COMPATIBILITY.md) · [Usage Guide](https://github.com/SmartyJohnway/federal-register-ts/blob/v1.2.0/docs/USAGE.md)

## Reliability and limits

- A missing field is not automatically `null`; a HTTP 404 is not proof of legal absence. Mixed batches can return partial success.
- Ordinary searches use SDK pagination limits. Provider behavior can change, and known upstream projection fields and `search_after_cursor` support remain deferred in the tracked capability registry.
- JSONP is returned as a string, never executed. Do not evaluate untrusted remote content.
- 1.1.1 was qualified on Node.js 22 and 24 (1,426 regression tests each), seven TypeScript versions, installed consumers and independent review. [Exact release evidence](https://github.com/SmartyJohnway/federal-register-ts/releases/tag/v1.1.1) · [Public CI](https://github.com/SmartyJohnway/federal-register-ts/actions/runs/52728755446). Qualification is bounded by tested contracts, not a defect-free guarantee.

## Live Showcase

[Open the interactive API workbench](https://federal-register-ts.netlify.app) to explore the capability registry and execute supported queries. It is a separate deployment: in the last verified observation on 2026-12-30 its [health endpoint](https://federal-register-ts.netlify.app/api/health) was healthy, reporting SDK 1.1.0, 54 allowed operations and 42 runnable operations. It does **not** demonstrate the 1.2 features.

## Documentation and contributing

- [API Reference](https://github.com/SmartyJohnway/federal-register-ts/blob/v1.2.0/docs/API_REFERENCE.md) · [Search](https://github.com/SmartyJohnway/federal-register-ts/blob/v1.2.0/docs/SEARCH.md) · [Capabilities](https://github.com/SmartyJohnway/federal-register-ts/blob/v1.2.0/docs/CAPABILITIES.md)
- [Usage](https://github.com/SmartyJohnway/federal-register-ts/blob/v1.2.0/docs/USAGE.md) · [Compatibility](https://github.com/SmartyJohnway/federal-register-ts/blob/v1.2.0/docs/COMPATIBILITY.md) · [1.2 Version Guide](https://github.com/SmartyJohnway/federal-register-ts/blob/main/docs/VERSION_GUIDE.md)
- [Contributing](https://github.com/SmartyJohnway/federal-register-ts/blob/main/CONTRIBUTING.md) · [Report issues](https://github.com/SmartyJohnway/federal-register-ts/issues)

For development, run `npm ci`, `npm run typecheck`, `npm run build`, and `npm run test:ci`. Use exact release tags for reproducible work; the repository's default branch may contain newer documentation than an installed package.

[MIT License](https://github.com/SmartyJohnway/federal-register-ts/blob/v1.2.0/LICENSE) © 2025 SmartyJohnway
