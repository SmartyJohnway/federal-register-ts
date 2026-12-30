# Version guide: stable 1.1.1 and the 1.2 preview

**Status (2026-12-30):** 1.1.1 is the published stable version. 1.2.0-rc.2 passed release qualification and is published as the npm `rc` prerelease. npm `latest` remains 1.1.1. Do not use a mutable tag to reproduce a qualification run.

| Area | Stable 1.1.1 | Published 1.2.0-rc.2 (preview) |
| --- | --- | --- |
| Core queries / errors | Existing public API and valid-input behavior preserved | Same default Core behavior; additive options |
| Path safety | Security closure | Inherits closure |
| Field types | Legacy explicit generics; returned fields may be missing | Optional observed projections (15 methods); optional keys inferred |
| Response validation | Existing decoders | Opt-in structural validation, not full JSON/XML schema |
| Transport | Legacy one-fetch behavior | Optional timeout/abort; bounded HTTP 429/503 retry and diagnostics |
| Options / JSONP | Legacy behavior; JSONP returned as raw string | Optional strict options and safe callback validation |
| Evidence / Research | Caller responsibility | Optional distinct entrypoints; provenance, bounded scan and explicit completeness |
| Dependency policy | Zero runtime dependencies | Zero runtime dependencies; Core does not import Research |

## Stable installation and migration

```bash
npm install federal-register-ts@1.1.1
npm view federal-register-ts dist-tags --json
```

Existing consumers need not adopt an optional interface. Re-test application-level assumptions about missing fields, error classes, raw responses and valid dynamic identifiers. Invalid exact dot segments, malformed Unicode, ambiguous multi-lookup commas and base URLs containing query/fragment delimiters are rejected before fetch in 1.1.1.

The following examples require the **1.2 preview**, not stable 1.1.1. Install the exact published version. For archival reproduction, the independently qualified tarball SHA256 is `0255ee25598dc620e888f644a9b40e8e35b263d41edd8893523c9c02970afb05`. [GitHub prerelease](https://github.com/SmartyJohnway/federal-register-ts/releases/tag/v1.2.0-rc.2).

```bash
npm install federal-register-ts@1.2.0-rc.2
node -p "require('federal-register-ts/package.json').version"
```

## Preview example: observe fields and enable reliability

These TypeScript examples use the same CommonJS compilation and package entrypoints as the qualified consumer tests.

```typescript
import { FederalRegisterClient } from 'federal-register-ts';
import { observedProjections } from 'federal-register-ts/dist/projections';

async function main() {
  const client = new FederalRegisterClient({
    responseValidation: 'structural',
    strictOptions: true,
    transport: {
      timeoutMs: 4000,
      retry: { maxAttempts: 2, maxElapsedMs: 8000 },
    },
  });
  const projected = observedProjections(client);
  const item = await projected.documents.find({
    documentNumber: '2025-12407',
    fields: ['title', 'cfr_references', 'explanation'],
  });
  console.log(item.title, item.cfr_references?.[0]?.part, item.explanation);
}
main().catch(console.error);
```

Missing fields stay missing; CFR part may be a string. Opt-in validation checks observed structure, not every possible upstream field. Retry is limited to 429/503, obeying policy and Retry-After; network errors are not retried. Details: [observed projections](https://github.com/SmartyJohnway/federal-register-ts/blob/ba8bf9e1fdd02128878bc967d9296f3df42eafed/docs/OBSERVED_PROJECTIONS.md), [validation](https://github.com/SmartyJohnway/federal-register-ts/blob/ba8bf9e1fdd02128878bc967d9296f3df42eafed/docs/RESPONSE_VALIDATION.md), [transport](https://github.com/SmartyJohnway/federal-register-ts/blob/ba8bf9e1fdd02128878bc967d9296f3df42eafed/docs/TRANSPORT_RELIABILITY.md).

## Preview example: bounded regulatory research

```typescript
import { researchDocuments } from 'federal-register-ts/dist/research';

async function main() {
  const result = await researchDocuments({
    search: { conditions: { term: 'steel' }, perPage: 10 },
    maxPages: 3,
    maxItems: 30,
    maxElapsedMs: 10000,
  }, { sdkVersion: '1.2.0-rc.2' });

  console.log(result.stopReason, result.complete, result.reportedCount);
}
main().catch(console.error);
```

The Evidence schema separates **ObservedFact** (actual fetch observations), **NormalizedFact** (decoded values, missing/null/present and transformation records) and **DerivedFinding** (research criteria, assumptions and coverage). Evidence V1 is independently versioned. Body capture is opt-in; public raw bodies are not content-redacted. Never put secrets in queries or URLs. No implicit storage/upload or general log sanitization is promised.

Research follows only qualifying, unmodified provider next links and stops at explicit budgets or ambiguity. It deduplicates document numbers; `complete` is bounded reconciliation with the observed query, not proof of all legal records. Unknown navigation keys (including `search_after_cursor`) fail closed. The full contract is in [Evidence & Research](https://github.com/SmartyJohnway/federal-register-ts/blob/ba8bf9e1fdd02128878bc967d9296f3df42eafed/docs/EVIDENCE_RESEARCH.md).

## Compatibility and known boundaries

- The optional HTTP classifier is `isHttpNotFound` (not `isHttp404`); status 404 does not establish semantic absence.
- Core and Research are not unrestricted crawlers. Deferred upstream projection fields / cursor-key support remain tracked capability gaps; exact provider traffic can drift.
- Legacy custom fetch may see URL userinfo; use credential-free URLs. Native Request rejects userinfo. JSONP is never executed.
- Selective structural tests and finite historical observations are not legal-data guarantees.
- No major version change is inferred from optional features. Any unavoidable incompatible contract requires a separate decision.

[Stable API Reference](https://github.com/SmartyJohnway/federal-register-ts/blob/v1.1.1/docs/API_REFERENCE.md) · [Preview API Reference](https://github.com/SmartyJohnway/federal-register-ts/blob/ba8bf9e1fdd02128878bc967d9296f3df42eafed/docs/API_REFERENCE.md) · [Preview usage](https://github.com/SmartyJohnway/federal-register-ts/blob/ba8bf9e1fdd02128878bc967d9296f3df42eafed/docs/USAGE.md) · [Changelog](https://github.com/SmartyJohnway/federal-register-ts/blob/main/docs/CHANGELOG.md).

## Local 1.2.0-rc.3 candidate
RC.2 is the published preview above. RC.3 is an isolated hardening candidate, not promoted to the registry. Consult package-bundled exact-version [transport documentation](TRANSPORT_RELIABILITY.md) in its own source/tag; root legacy CFR declarations are intentionally not widened pending separate compatibility adjudication.
