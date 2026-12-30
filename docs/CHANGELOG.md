# Release history

This index distinguishes published releases from qualified but unpublished candidates. For public install availability always check the npm registry, not the repository branch.

## 1.1.1 — 2026-12-30 — stable, published

- Security: SDK-built dynamic path identifiers encoded independently; exact dot segments, malformed Unicode, ambiguous multi-lookup commas and base URL query/fragment delimiters rejected before fetch.
- Compatibility: existing valid lookup inputs, response/error contracts, public API, Node 22/24 and zero runtime dependencies preserved.
- Release engineering: exact version, commit, artifact digest, registry prestate and protected staging gate.
- Qualification: 1,426 regression tests per supported Node runtime; seven TypeScript compiler points, installed CJS/ESM consumers, 192 security and 98 wire cases per runtime. Reproducible Windows/Linux packaging plus independent review.
- [GitHub release](https://github.com/SmartyJohnway/federal-register-ts/releases/tag/v1.1.1) · [npm 1.1.1](https://www.npmjs.com/package/federal-register-ts/v/1.1.1) · [CI](https://github.com/SmartyJohnway/federal-register-ts/actions/runs/52728755446).
- Commit `8dd0eda8a30d18e74cc0190e1fdd559f43d7fcc6`, published tarball 108,496 bytes, SHA256 `a63cc7f956d9535811aace3696be85fb9510816d4a8b818b490e4fa3f1ba552c`.

## 1.2.0-rc.2 — 2026-12-30 — prerelease, published

- Additive opt-in observed projections (15 methods), structural validation (98 operation/JSONP routes), bounded transport, strict options, safer JSONP callback validation, Evidence V1 and guarded document research.
- Preserve Core defaults. Ordinary paging accepts minimum 1; ceilings are SDK bounds, not guaranteed provider capacity.
- rc.2 corrects bundled documentation and qualification checks; runtime and declaration files are byte-identical to rc.1.
- Qualification: 1,808 regression tests, independent rc.1 black-box evidence reproduced against rc.2, installed consumers, seven compiler points, Windows/Linux exact package identity, documentation and Showcase checks. Upstream drift remains bounded, not universally proven.
- [Version guide](https://github.com/SmartyJohnway/federal-register-ts/blob/main/docs/VERSION_GUIDE.md) · [Frozen candidate source](https://github.com/SmartyJohnway/federal-register-ts/tree/ba8bf9e1fdd02128878bc967d9296f3df42eafed) · [CI](https://github.com/SmartyJohnway/federal-register-ts/actions/runs/52726977178) · [Release qualification (publish=false)](https://github.com/SmartyJohnway/federal-register-ts/actions/runs/52726981925).
- Published tarball 188,253 bytes; SHA256 `0255ee25598dc620e888f644a9b40e8e35b263d41edd8893523c9c02970afb05`. Published under npm `rc`; `latest` remains 1.1.1. Exact release commit `33144565f36558adbd88cb56f1ed660ebcb37b11`. [GitHub prerelease](https://github.com/SmartyJohnway/federal-register-ts/releases/tag/v1.2.0-rc.2) · [npm preview](https://www.npmjs.com/package/federal-register-ts/v/1.2.0-rc.2) · [Main CI](https://github.com/SmartyJohnway/federal-register-ts/actions/runs/52749969517) · [Protected publish](https://github.com/SmartyJohnway/federal-register-ts/actions/runs/52750196397).

## Earlier releases

See the [original GitHub releases](https://github.com/SmartyJohnway/federal-register-ts/releases) and [npm version history](https://www.npmjs.com/package/federal-register-ts?activeTab=versions). The stable 1.1.0 [tag](https://github.com/SmartyJohnway/federal-register-ts/tree/v1.1.0) preserves its own historical source and documentation. This index does not rewrite earlier release records.

## 1.2.0-rc.3 — local hardening candidate, not published
- RFC HTTP-date compatibility, typed malformed Unicode query, safe-integer/own-data/nested-selector validation, credential-safe URL errors, effective URL Evidence admission and expanded recognizable sensitive-value heuristics.
- Optional URL/body byte limits and strict base URL policy, decoder outcome diagnostics and documentation; preserve published RC.2 and stable 1.1.1 tags/artifacts. Exact candidate qualification is separate from publication.
