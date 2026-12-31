# Federal Register TS

[![npm](https://img.shields.io/npm/v/federal-register-ts/latest)](https://www.npmjs.com/package/federal-register-ts)
[![CI](https://github.com/SmartyJohnway/federal-register-ts/actions/workflows/ci.yml/badge.svg?branch=main)](https://github.com/SmartyJohnway/federal-register-ts/actions/workflows/ci.yml)
[![License: MIT](https://img.shields.io/badge/License-MIT-yellow.svg)](https://opensource.org/licenses/MIT)

A **zero-runtime-dependency TypeScript SDK** for the [FederalRegister.gov API](https://www.federalregister.gov). Search published documents, monitor public inspection, retrieve official metadata and build repeatable regulatory-data workflows in Node.js.

> Independent open-source library. Not affiliated with or endorsed by NARA, OFR or the U.S. government. API observations and SDK-derived results are not legal advice or proof of regulatory completeness.

## Start here

| Goal | Where to start |
| --- | --- |
| Install stable | [v2.1.0 on npm](https://www.npmjs.com/package/federal-register-ts/v/2.1.0) |
| Production usage | [English](https://github.com/SmartyJohnway/federal-register-ts/blob/v2.1.0/docs/PRODUCTION_GUIDE.md) · [繁體中文](https://github.com/SmartyJohnway/federal-register-ts/blob/v2.1.0/docs/PRODUCTION_GUIDE.zh-TW.md) |
| Discovery and adoption | [English](https://github.com/SmartyJohnway/federal-register-ts/blob/v2.1.0/docs/DISCOVERY.md) · [繁體中文](https://github.com/SmartyJohnway/federal-register-ts/blob/v2.1.0/docs/DISCOVERY.zh-TW.md) |
| Upgrade from 1.2.0 | [2.0 migration guide](https://github.com/SmartyJohnway/federal-register-ts/blob/v2.1.0/docs/MIGRATION_2_0.md) |
| Learn the API | [Quick Start](#quick-start) · [API Reference](https://github.com/SmartyJohnway/federal-register-ts/blob/v2.1.0/docs/API_REFERENCE.md) |
| Understand responses and evidence | [Wire contract](https://github.com/SmartyJohnway/federal-register-ts/blob/v2.1.0/docs/V2_CONTRACT.md) · [Evidence & Research](https://github.com/SmartyJohnway/federal-register-ts/blob/v2.1.0/docs/EVIDENCE_RESEARCH.md) |
| Compare releases | [Version guide](https://github.com/SmartyJohnway/federal-register-ts/blob/main/docs/VERSION_GUIDE.md) · [Changelog](https://github.com/SmartyJohnway/federal-register-ts/blob/main/docs/CHANGELOG.md) · [GitHub Releases](https://github.com/SmartyJohnway/federal-register-ts/releases) |
| Explore the API interactively | [Live Showcase](https://federal-register-ts.netlify.app) (separate, older deployment) |

## Install

```bash
npm install federal-register-ts@2.1.0
npm view federal-register-ts dist-tags --json
```

As of 2026-12-31, npm `latest` is **2.1.0**. No public 2.1 RC was issued. The historical `rc` tag remains **1.2.0-rc.3**. The 1.2.0 compatibility release remains available by exact version. 2.1 adds four opt-in pure helpers in the discovery subpath and retains all 332 distributed files of 2.0.1 byte-for-byte. No new endpoints, automatic network requests, runtime dependencies or default changes. Both English and Traditional Chinese production guides are bundled. 2.0 is an intentional major change; review the migration guide before upgrading. Pin an exact version for reproducibility.

## Quick Start

```typescript
import { FederalRegisterClient } from 'federal-register-ts';

const client = new FederalRegisterClient({
  transport: { timeoutMs: 5000, maxRequestUrlBytes: 16384, maxResponseBytes: 8 * 1024 * 1024,
    retry: { maxAttempts: 2, maxElapsedMs: 12000, baseDelayMs: 500, maxDelayMs: 3000 } },
});

async function main() {
  const result = await client.documents.search({
    conditions: { term: 'steel', types: ['RULE', 'PRORULE'] },
    fields: ['document_number', 'title', 'publication_date'],
    perPage: 10,
  });
  console.log('Provider-reported count:', result.count);
  for (const doc of result.results ?? []) console.log(doc.document_number, doc.title);
}
main().catch(() => console.error('Request failed; see the production guide for safe diagnostic classification.'));
```

This example opts into finite transport budgets. Defaults do not retry, queue or impose a timeout/byte cap. Use a paced, serial caller queue and stop on throttling or unavailability; see the [production guide](https://github.com/SmartyJohnway/federal-register-ts/blob/v2.1.0/docs/PRODUCTION_GUIDE.md).

Field selection is inferred by the root client. Requested fields can still be missing; explicit `null` is not the same as absence. For CFR part, narrow a string/number/null/undefined value and retain leading zeros. Read the [migration guide](https://github.com/SmartyJohnway/federal-register-ts/blob/v2.1.0/docs/MIGRATION_2_0.md) for the explicit `rawResponses` escape.

## Optional discovery

Use `federal-register-ts/discovery` for PI evidence state, citation parsing and page-range grouping, and caller-supplied agency catalog ranking. These synchronous functions do not fetch or change Core behavior. See [Discovery](https://github.com/SmartyJohnway/federal-register-ts/blob/v2.1.0/docs/DISCOVERY.md).

## Architecture and version boundary

```mermaid
flowchart TB
    A[Node.js / TypeScript consumer] --> B[SDK Core: typed wire contract]
    B --> C[FederalRegister.gov API]
    A -. explicit raw access .-> R[Raw Responses: unknown JSON or decoded text]
    R --> B
    A -. opt-in .-> D[Structural validation and transport policy]
    D --> B
    A -. opt-in .-> E[Evidence V1 / bounded document research]
    E --> B
    E --> C
    A -. pure opt-in .-> F[Discovery: caller-supplied evidence, no network]
```

- 54 canonical operations, 44 JSONP companions, 14 namespaces. The historical 120-capability registry is a traceability baseline, not a claim of 120 endpoints or complete provider coverage.
- 2.0 corrects the known 1.x legacy type defect: 15 field-inferred methods, missing/null/unknown distinction, and mandatory default validation of known present JSON fields, including unrequested fields.
- Stricter own-data inputs, credential-free canonical base URLs and safe JSONP grammar are default. JSONP is never executed. Explicit raw access preserves request/transport/HTTP safeguards and does not refetch automatically.
- Structural validation, timeouts, retries, byte caps, Evidence V1 and Research remain opt-in; Core does not require Research. Transport byte limits are not process-memory guarantees. Upstream 404 does not establish semantic absence.

## Release qualification and compatibility

- **2.1.0 (current stable)**: additive pure Discovery helpers with 332/332 prior dist files unchanged; 49 local qualification groups, 2,235 tests per Node 22/24, seven compiler points, independent 58 + 63 assertions with zero failures on original candidate, one documentation observation closed with two-doc delta only and both scripts replayed on exact final tar. Public 375/375 files verified; 253,511 bytes, SHA256 `f6bfc7c60cd1b728c0d3e7c8c8e58a9a6a92d8942978d0dbd02ea6070c95a73e`. [Main CI](https://github.com/SmartyJohnway/federal-register-ts/actions/runs/52964398362) · [Protected publication](https://github.com/SmartyJohnway/federal-register-ts/actions/runs/52964609715) · [Release](https://github.com/SmartyJohnway/federal-register-ts/releases/tag/v2.1.0).

- **2.0.1 (historical stable)**: documentation-only; 332/332 dist files byte-identical to public 2.0.0. 49 suites, 2,135/2,135 tests per Node 22/24; 7 compiler versions; bilingual guide 6 snippets × 7 compilers × 3 modern resolution modes, 20/20 offline guide mocks per runtime, 349/349 exact public consumer files. Tarball 229,817 bytes; SHA256 `9cf25338154f6dbf7420be37ee4d7de400160b334b69d3416c823ecd74e1e7b1`. [Main CI](https://github.com/SmartyJohnway/federal-register-ts/actions/runs/52933667148) · [Protected publication](https://github.com/SmartyJohnway/federal-register-ts/actions/runs/52933846662) · [2.0.1 Release](https://github.com/SmartyJohnway/federal-register-ts/releases/tag/v2.0.1).

- **2.0.0**: 2,131/2,131 regression tests each on Node 22 and 24, seven exact TypeScript compiler points, 151 archived official specimens across three modes, 411 CJS/ESM resolution paths. Independent RC.1 review and original script replay against stable, 332 identical dist files. Public tarball 221,216 bytes; SHA256 `8f3546ec08a33b04e105e4e9490a43933e7575d586bb3729b422cbe07b2fc2fc`.
- [Main CI](https://github.com/SmartyJohnway/federal-register-ts/actions/runs/52920391731) · [Protected publication](https://github.com/SmartyJohnway/federal-register-ts/actions/runs/52920557358) · [2.0.0 Release](https://github.com/SmartyJohnway/federal-register-ts/releases/tag/v2.0.0). Qualification remains bounded: 16 unconfirmed shapes are not invented and 24 live obligations remain bounded. No universal upstream or legal correctness guarantee.
- Node 22 and 24 are supported. TypeScript tested at 5.0.4, 5.2.2, 5.4.5, 5.6.3, 5.9.3, 6.0.3, 7.0.2. CommonJS distribution with verified native Node ESM consumption; no separate native dual ESM or browser compatibility claim.
- [Compatibility](https://github.com/SmartyJohnway/federal-register-ts/blob/v2.1.0/docs/COMPATIBILITY.md) · [Usage](https://github.com/SmartyJohnway/federal-register-ts/blob/v2.1.0/docs/USAGE.md) · [Search](https://github.com/SmartyJohnway/federal-register-ts/blob/v2.1.0/docs/SEARCH.md) · [Capabilities](https://github.com/SmartyJohnway/federal-register-ts/blob/v2.1.0/docs/CAPABILITIES.md).

## Live Showcase

[Open the API workbench](https://federal-register-ts.netlify.app). This is a separate deployment, not a 2.x demonstration: the 2026-12-31 [health observation](https://federal-register-ts.netlify.app/api/health) reported SDK 1.1.0, 54 allowed operations and 42 runnable operations. Local 2.1.0 Showcase tests passed 200/200; deployment has not been performed as part of this release.

## Development

See [Contributing](https://github.com/SmartyJohnway/federal-register-ts/blob/main/CONTRIBUTING.md) and [report issues](https://github.com/SmartyJohnway/federal-register-ts/issues). Run `npm ci`, `npm run typecheck`, `npm run build` and `npm run test:ci`. Use exact release tags; the main branch may contain post-release documentation updates.

[MIT License](https://github.com/SmartyJohnway/federal-register-ts/blob/v2.1.0/LICENSE) © 2025 SmartyJohnway
