# Version guide: stable 1.2.0 and migration from 1.1.1

**Status (2026-12-31):** 1.2.0 is the published stable version under npm `latest`. 1.2.0-rc.3 remains the historical npm `rc` preview. Pin exact versions for qualification and reproduction.

| Area | Historical stable 1.1.1 | Stable 1.2.0 |
| --- | --- | --- |
| Core queries / errors | Existing public API and valid-input behavior preserved | Same default Core behavior; additive options |
| Path safety | Security closure | Inherits closure; invalid request data and numeric/Unicode boundaries hardened |
| Field types | Legacy explicit generics; returned fields may be missing | Optional observed projections (15 methods); optional keys inferred |
| Response validation | Existing decoders | Opt-in structural validation, not full JSON/XML schema |
| Transport | Legacy one-fetch behavior | Optional timeout/abort; bounded HTTP 429/503 retry, diagnostics and URL/body limits |
| Options / JSONP | Legacy behavior; JSONP returned as raw string | Optional strict options and safe callback validation |
| Evidence / Research | Caller responsibility | Optional distinct entrypoints; provenance, bounded scan and explicit completeness |
| Dependency policy | Zero runtime dependencies | Zero runtime dependencies; Core does not import Research |

## Stable installation and migration

```bash
npm install federal-register-ts@1.2.0
npm view federal-register-ts dist-tags --json
```

Existing consumers need not adopt an optional interface. Re-test application-level assumptions about missing fields, error classes, raw responses and valid dynamic identifiers. Invalid exact dot segments, malformed Unicode, ambiguous multi-lookup commas and base URLs containing query/fragment delimiters are rejected before fetch in 1.1.1.

The following examples require **1.2.0**, not historical 1.1.1. The published tarball SHA256 is `1d4d42cb88d2d29adce7208c3508a2005e5b48b3bcb101cbb6e7e2650c993969`. [GitHub stable release](https://github.com/SmartyJohnway/federal-register-ts/releases/tag/v1.2.0).

```bash
npm install federal-register-ts@1.2.0
node -p "require('federal-register-ts/package.json').version"
```

## Example: observe fields and enable reliability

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

Missing fields stay missing; CFR part may be a string. Opt-in validation checks observed structure, not every possible upstream field. Retry is limited to 429/503, obeying policy and Retry-After; network errors are not retried. Details: [observed projections](https://github.com/SmartyJohnway/federal-register-ts/blob/v1.2.0/docs/OBSERVED_PROJECTIONS.md), [validation](https://github.com/SmartyJohnway/federal-register-ts/blob/v1.2.0/docs/RESPONSE_VALIDATION.md), [transport](https://github.com/SmartyJohnway/federal-register-ts/blob/v1.2.0/docs/TRANSPORT_RELIABILITY.md).

## Example: bounded regulatory research

```typescript
import { researchDocuments } from 'federal-register-ts/dist/research';

async function main() {
  const result = await researchDocuments({
    search: { conditions: { term: 'steel' }, perPage: 10 },
    maxPages: 3,
    maxItems: 30,
    maxElapsedMs: 10000,
  }, { sdkVersion: '1.2.0' });

  console.log(result.stopReason, result.complete, result.reportedCount);
}
main().catch(console.error);
```

The Evidence schema separates **ObservedFact** (actual fetch observations), **NormalizedFact** (decoded values, missing/null/present and transformation records) and **DerivedFinding** (research criteria, assumptions and coverage). Evidence V1 is independently versioned. Body capture is opt-in; public raw bodies are not content-redacted. Never put secrets in queries or URLs. No implicit storage/upload or general log sanitization is promised.

Research follows only qualifying, unmodified provider next links and stops at explicit budgets or ambiguity. It deduplicates document numbers; `complete` is bounded reconciliation with the observed query, not proof of all legal records. Unknown navigation keys (including `search_after_cursor`) fail closed. The full contract is in [Evidence & Research](https://github.com/SmartyJohnway/federal-register-ts/blob/v1.2.0/docs/EVIDENCE_RESEARCH.md).

## 1.2.0 hardening and limits

- With explicit transport policy, Retry-After accepts integer seconds (not fractional seconds) and the three RFC 9110 HTTP-date forms. Invalid, cap-exceeding or budget-exceeding values stop with diagnostic reasons. Decoder outcome is distinct from transport completion.
- Optional strict base URL policy and maxRequestUrlBytes / maxResponseBytes bound final encoded request URL and decoded body bytes, not process memory or every intermediate allocation.
- Evidence rejects unexpected effective URLs under its admission rules; redaction is limited to its documented policy, never a universal secret detector.
- Legacy root CFR part declarations can be incorrect at runtime (wire strings occur); default field projections can both overpromise presence and omit real fields. Observed projections express optional/missing fields and string/number/null values more conservatively. No coercion or incompatible root type change is claimed.
- External 1.2.0 stable-install review reported 31 PASS / 0 FAIL / 3 OBSERVE and strict TypeScript checks. F3 remains disclosed, not fixed; full major-version wire/type audit is planned. Raw external scripts not replayed. [Release evidence](https://github.com/SmartyJohnway/federal-register-ts/releases/tag/v1.2.0).

## Compatibility and known boundaries

- The optional HTTP classifier is `isHttpNotFound` (not `isHttp404`); status 404 does not establish semantic absence.
- Core and Research are not unrestricted crawlers. Deferred upstream projection fields / cursor-key support remain tracked capability gaps; exact provider traffic can drift.
- Legacy custom fetch may see URL userinfo; use credential-free URLs. Native Request rejects userinfo. JSONP is never executed.
- Selective structural tests and finite historical observations are not legal-data guarantees.
- No major version change is inferred from optional features. Any unavoidable incompatible contract requires a separate decision.

[Historical 1.1.1 API Reference](https://github.com/SmartyJohnway/federal-register-ts/blob/v1.1.1/docs/API_REFERENCE.md) · [1.2.0 API Reference](https://github.com/SmartyJohnway/federal-register-ts/blob/v1.2.0/docs/API_REFERENCE.md) · [1.2.0 usage](https://github.com/SmartyJohnway/federal-register-ts/blob/v1.2.0/docs/USAGE.md) · [Changelog](https://github.com/SmartyJohnway/federal-register-ts/blob/main/docs/CHANGELOG.md).


## 2.0 migration candidate

The exact 2.0.0 contract is documented in [the migration guide](MIGRATION_2_0.md) and [V2 contract](V2_CONTRACT.md). Evaluate an exact qualified tarball; registry installation requires independent availability confirmation. Stable 1.2.0 remains the migration baseline until a separate 2.0 publication receipt.
