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
- Published tarball 188,253 bytes; SHA256 `0255ee25598dc620e888f644a9b40e8e35b263d41edd8893523c9c02970afb05`. Published under npm `rc`; at that release, `latest` was 1.1.1. Exact release commit `33144565f36558adbd88cb56f1ed660ebcb37b11`. [GitHub prerelease](https://github.com/SmartyJohnway/federal-register-ts/releases/tag/v1.2.0-rc.2) · [npm preview](https://www.npmjs.com/package/federal-register-ts/v/1.2.0-rc.2) · [Main CI](https://github.com/SmartyJohnway/federal-register-ts/actions/runs/52749969517) · [Protected publish](https://github.com/SmartyJohnway/federal-register-ts/actions/runs/52750196397).

## 1.2.0-rc.3 — 2026-12-30 — prerelease, published

- Invalid-input hardening: reject unsafe integers, inherited/accessor request data, malformed Unicode and unknown nested selectors; preserve valid legacy wire behavior.
- Retry-After follows RFC 9110 integer seconds and three HTTP-date forms; invalid or over-budget values stop with diagnostic reasons, not premature retries.
- Optional strict base URL and request URL/decoded response byte limits; credential-safe invalid-URL errors, effective URL Evidence admission and expanded sensitive-value heuristics.
- Decoder outcome diagnostics separate HTTP transport completion from operation success. Legacy root type mismatches (notably CFR part and default projection fields) remain explicit limitations; observed projections are the recommended alternative.
- Qualification: 1,884 regression tests per supported Node runtime, seven compiler versions, preserved 98-method wire comparison, corrected adversarial oracles and earlier independent reviewer scripts; fresh RC.3 reports were subsequently received with bounded findings; raw scripts not replayed.
- Exact release commit: 41a3d3ea8a05e50eefa89e9c34052e73ce9ea1ec; published tarball 198,316 bytes; SHA256 f6d15ff217f329163dc01fc7a46d7bf10fb3a72921843459c914548ca9ecf350. Published under npm rc; at that release, latest was 1.1.1.
- [GitHub prerelease](https://github.com/SmartyJohnway/federal-register-ts/releases/tag/v1.2.0-rc.3) · [npm preview](https://www.npmjs.com/package/federal-register-ts/v/1.2.0-rc.3) · [Main CI](https://github.com/SmartyJohnway/federal-register-ts/actions/runs/52771500753) · [Protected publish](https://github.com/SmartyJohnway/federal-register-ts/actions/runs/52771750551).

## 1.2.0 - 2026-12-31 - stable, published

- Compatibility transition from RC.3: all 312 distributed runtime/declaration entries byte-identical, package version and bundled explanatory documentation updated.
- Opt-in observed projections, structural validation, transport reliability and byte budgets, Evidence V1 and bounded Research. Zero runtime dependencies. Preserves valid legacy wire/default behavior.
- Known F3 legacy type defect explicitly disclosed; observed projections recommended. Full major-version wire/type contract work planned, not released.
- Qualification: 1,884 regression tests per supported Node runtime, seven TypeScript compiler versions; installed public Node 22/24 consumers verified, exact public package digest, CI 12/12 and protected publish successful. External stable review reported 31 PASS / 0 FAIL / 3 OBSERVE (raw scripts not independently replayed).
- Published tarball 198,580 bytes; SHA256 `1d4d42cb88d2d29adce7208c3508a2005e5b48b3bcb101cbb6e7e2650c993969`; commit `52032c52986cc5b8d176d3cdac20c759115d6b9d`. npm latest=1.2.0, historical rc=1.2.0-rc.3.
- [GitHub release](https://github.com/SmartyJohnway/federal-register-ts/releases/tag/v1.2.0) | [npm 1.2.0](https://www.npmjs.com/package/federal-register-ts/v/1.2.0) | [Main CI](https://github.com/SmartyJohnway/federal-register-ts/actions/runs/52881672046) | [Protected publish](https://github.com/SmartyJohnway/federal-register-ts/actions/runs/52881856999).

## 2.0.0 — qualification candidate (not a publication receipt)

- Major wire-honest type contract, inferred field projection, default typed validation, explicit raw escape, stricter request defaults and preserved 98 method routes.
- Independently reviewed 2.0.0-rc.1 was an isolated candidate, not an npm release. The 2.0.0 qualification candidate clarifies repeated base-path separators and opt-in byte/time bounds; see the [migration guide](MIGRATION_2_0.md). Registry status must be verified separately.

## Earlier releases

See the [original GitHub releases](https://github.com/SmartyJohnway/federal-register-ts/releases) and [npm version history](https://www.npmjs.com/package/federal-register-ts?activeTab=versions). The stable 1.1.0 [tag](https://github.com/SmartyJohnway/federal-register-ts/tree/v1.1.0) preserves its own historical source and documentation. This index does not rewrite earlier release records.
