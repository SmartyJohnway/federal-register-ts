# Version guide: 2.1.0 stable and migration from 1.x

**Status (2026-12-31):** npm `latest` is 2.1.0, with `rc` still pointing to the historical 1.2.0-rc.3 preview. 1.2.0 and earlier releases remain available by exact version. Use pinned release tags and tarballs for reproducible qualification.

| Area | 1.1.1 (historical) | 1.2.0 (compatibility baseline) | 2.x (2.1.0 current stable) |
| --- | --- | --- | --- |
| Method routes | 54 canonical + 44 JSONP | Same; additive opt-in features | 98 routes retained |
| Field contract | Legacy explicit generics | Optional observed projections | Root infers selected fields; optional missing, explicit null, unknown distinguished |
| JSON validation | Existing decoders | Optional structural validation | Default known-present typed guard plus optional structural validation |
| Raw response escape | Legacy return contract | Legacy return contract | Explicit `rawResponses`: unknown JSON or decoded text |
| Request safety | Path encoding and dot-segment closure | Hardening and optional strict modes | Strict own-data inputs, canonical credential-free URL, safe JSONP by default |
| Transport | One-fetch legacy behavior | Opt-in timeout/abort/retry/limits | Opt-in retained; explicit strict redirect policy and effective URL check |
| Evidence / research | Caller responsibility | Evidence V1 and bounded Research opt-in | Same separate, opt-in contracts |
| Discovery helpers | Not included | Not included | 2.1 opt-in pure PI, citation and agency analysis; no new routes or implicit calls |
| Runtime dependencies | Zero | Zero | Zero |

## Installation

```bash
npm install federal-register-ts@2.1.0
node -p "require('federal-register-ts/package.json').version"
npm view federal-register-ts dist-tags --json
```

Published 2.1.0 tarball: 253,511 bytes; SHA256 `f6bfc7c60cd1b728c0d3e7c8c8e58a9a6a92d8942978d0dbd02ea6070c95a73e`. [Release](https://github.com/SmartyJohnway/federal-register-ts/releases/tag/v2.1.0) · [npm](https://www.npmjs.com/package/federal-register-ts/v/2.1.0). All 332 previous dist files are unchanged; optional [Discovery](DISCOVERY.md) and [繁體中文](DISCOVERY.zh-TW.md) are bundled. No public 2.1 RC.

Historical published 2.0.1 tarball: 229,817 bytes; SHA256 `9cf25338154f6dbf7420be37ee4d7de400160b334b69d3416c823ecd74e1e7b1`. [Release](https://github.com/SmartyJohnway/federal-register-ts/releases/tag/v2.0.1) · [npm](https://www.npmjs.com/package/federal-register-ts/v/2.0.1). The 332 dist files are unchanged; both production guides are bundled: [English](PRODUCTION_GUIDE.md) · [繁體中文](PRODUCTION_GUIDE.zh-TW.md).

Historical published 2.0.0 tarball: 221,216 bytes; SHA256 `8f3546ec08a33b04e105e4e9490a43933e7575d586bb3729b422cbe07b2fc2fc`. [Release](https://github.com/SmartyJohnway/federal-register-ts/releases/tag/v2.0.0) · [npm](https://www.npmjs.com/package/federal-register-ts/v/2.0.0). For 1.x applications, pin the old version while migrating and consult its [historical 1.2.0 guide](https://github.com/SmartyJohnway/federal-register-ts/blob/v1.2.0/docs/USAGE.md).

## Upgrade checklist

- Replace explicit legacy projection generic assumptions with inferred `fields` selectors. Narrow optional fields and explicit null. CFR part can be string (including leading zeros), number or null; never coerce it implicitly.
- Handle the default typed response-shape error for an invalid known present field, even if it was not selected. Explicit raw access is a separate request, not a hidden fallback; JSON is unknown and text is transport-decoded text.
- Remove `strictOptions:false`; use plain own-data inputs and a credential-free canonical base URL. Internal repeated separators are retained, trailing separators normalized. Explicit strict policy also rejects observable unexpected effective URL. JSONP callback safety is required by default.
- Keep transport timeouts, retries and byte caps explicit; choose bounds appropriate to the source. `Retry-After` is integer seconds or RFC 9110 HTTP-date; invalid or over-budget values stop with diagnostics. These policies are not a total memory cap.
- Prefer canonical package subpaths, while supported historic `dist/*` paths retain identity. Review the [migration guide](MIGRATION_2_0.md) and [wire contract](V2_CONTRACT.md).

## Example: root typed projection and bounded transport

```typescript
import { FederalRegisterClient } from 'federal-register-ts';

async function main() {
  const client = new FederalRegisterClient({
    baseUrlPolicy: 'strict',
    transport: { timeoutMs: 5000, maxRequestUrlBytes: 16384, maxResponseBytes: 8 * 1024 * 1024 },
  });
  const item = await client.documents.find({
    documentNumber: '2025-12407', fields: ['title', 'cfr_references', 'page_views'],
  });
  for (const ref of item.cfr_references ?? []) {
    if (typeof ref.part === 'string') console.log(ref.part);
    else if (typeof ref.part === 'number') console.log(ref.part);
  }
  if (Object.hasOwn(item, 'page_views')) console.log(item.page_views);
}
main().catch(() => console.error('Request failed; see the production guide for safe diagnostic classification.'));
```

## Example: bounded regulatory research

```typescript
import { researchDocuments } from 'federal-register-ts/research';

async function main() {
  const result = await researchDocuments({
    search: { conditions: { term: 'steel' }, perPage: 10 },
    maxPages: 3, maxItems: 30, maxElapsedMs: 10000,
  }, { sdkVersion: '2.1.0' });
  console.log(result.stopReason, result.complete, result.reportedCount);
}
main().catch(() => console.error('Request failed; see the production guide for safe diagnostic classification.'));
```

Evidence V1 separates ObservedFact, NormalizedFact and DerivedFinding; the schema is independently versioned. Public body capture is opt-in and not a log sanitizer. Research follows qualifying provider next links only, reconciles observed results and reports incompleteness; `complete` is not a guarantee of all legal records. Unknown navigation keys, including `search_after_cursor`, fail closed. See [Evidence & Research](EVIDENCE_RESEARCH.md).

## Qualification and known boundaries

- **2.1.0 (current stable)**: additive pure Discovery helpers with 332/332 prior dist files unchanged; 49 local qualification groups, 2,235 tests per Node 22/24, seven compiler points, independent 58 + 63 assertions with zero failures on original candidate, one documentation observation closed with two-doc delta only and both scripts replayed on exact final tar. Public 375/375 files verified; 253,511 bytes, SHA256 `f6bfc7c60cd1b728c0d3e7c8c8e58a9a6a92d8942978d0dbd02ea6070c95a73e`. [Main CI](https://github.com/SmartyJohnway/federal-register-ts/actions/runs/52964398362) · [Protected publication](https://github.com/SmartyJohnway/federal-register-ts/actions/runs/52964609715) · [Release](https://github.com/SmartyJohnway/federal-register-ts/releases/tag/v2.1.0).

- Historical 2.0.1 documentation-only qualification: 2,135/2,135 per Node22/24; 49 package snippets across seven compiler points, six extracted bilingual guide snippets across three modern resolver modes (126 compilations), 20 actual offline guide mocks per runtime, 349/349 exact public install files, 332/332 dist unchanged. [Main CI](https://github.com/SmartyJohnway/federal-register-ts/actions/runs/52933667148) · [Protected publish](https://github.com/SmartyJohnway/federal-register-ts/actions/runs/52933846662).

- Historical 2.0.0: 2,131/2,131 regression checks per supported Node runtime, seven compiler points, 151 archived specimens replayed in three modes, 411 CJS/ESM import resolutions, and 200 local Showcase tests. Two independent RC.1 reviews, original scripted replays against stable, 332 byte-identical dist files. [CI](https://github.com/SmartyJohnway/federal-register-ts/actions/runs/52920391731) · [Protected publish](https://github.com/SmartyJohnway/federal-register-ts/actions/runs/52920557358).
- Historical 2.0.0 published package installation verified on Node 22 and 24, 347/347 exact files each, CommonJS and native Node ESM. See [Compatibility](COMPATIBILITY.md); no native dual ESM or browser claim.
- 16 source-only/unconfirmed shapes remain unknown, 24 live obligations bounded, no universal provider coverage, legal interpretation, or complete security guarantee. The public Showcase is separately deployed and remained on SDK 1.1.0 in the 2026-12-31 health observation.

[Published 1.1.1 reference](https://github.com/SmartyJohnway/federal-register-ts/blob/v1.1.1/docs/API_REFERENCE.md) · [Published 1.2.0 reference](https://github.com/SmartyJohnway/federal-register-ts/blob/v1.2.0/docs/API_REFERENCE.md) · [2.0.0 reference](https://github.com/SmartyJohnway/federal-register-ts/blob/v2.0.0/docs/API_REFERENCE.md) · [Changelog](CHANGELOG.md).
