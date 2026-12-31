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
- Known F3 legacy type defect explicitly disclosed; observed projections recommended. At this release, full major-version wire/type contract work was planned; see the later 2.0.0 release.
- Qualification: 1,884 regression tests per supported Node runtime, seven TypeScript compiler versions; installed public Node 22/24 consumers verified, exact public package digest, CI 12/12 and protected publish successful. External stable review reported 31 PASS / 0 FAIL / 3 OBSERVE (raw scripts not independently replayed).
- Published tarball 198,580 bytes; SHA256 `1d4d42cb88d2d29adce7208c3508a2005e5b48b3bcb101cbb6e7e2650c993969`; commit `52032c52986cc5b8d176d3cdac20c759115d6b9d`. At this release, npm latest=1.2.0, historical rc=1.2.0-rc.3.
- [GitHub release](https://github.com/SmartyJohnway/federal-register-ts/releases/tag/v1.2.0) | [npm 1.2.0](https://www.npmjs.com/package/federal-register-ts/v/1.2.0) | [Main CI](https://github.com/SmartyJohnway/federal-register-ts/actions/runs/52881672046) | [Protected publish](https://github.com/SmartyJohnway/federal-register-ts/actions/runs/52881856999).

## 2.0.0 - 2026-12-31 - stable, published
- Major wire-honest type contract: 15 inferred field projections, default typed validation of known present JSON domains, explicit raw escape returning unknown JSON or decoded text, stricter own-data/credential-free URL/safe JSONP defaults. 54 canonical operations and 44 JSONP companion routes retained; zero runtime dependencies.
- F3 legacy false promises corrected in the major release (including lexical CFR part, optional missing fields and explicit null). Source-only/unconfirmed domains remain unknown, not guessed. Transport, structural checks, Evidence V1 and Research remain separately opt-in; no new default size cap.
- Independent 2.0.0-rc.1 was an isolated candidate, not a public npm release. Two independent reviewers found no unexplained high/medium defect; original tests replayed against stable. 332 dist entries unchanged; documentation clarifies internal URL separators and explicit resource limits.
- Qualification: 2,131 regression checks per supported Node runtime, seven compiler points, 151 archived government specimens replayed in three modes, 411 CJS/ESM resolution paths, 200 local Showcase tests. GitHub CI 12/12; exact Linux and public npm artifacts match. Fresh Node22/24 consumers each 347/347 files byte-identical, CJS/ESM PASS. 16 unknown field shapes and 24 live obligations remain bounded; no universal coverage or legal correctness claim. Showcase not deployed with 2.0.
- Published 2026-12-31 07:23:58 UTC, 221,216 bytes; SHA256 `8f3546ec08a33b04e105e4e9490a43933e7575d586bb3729b422cbe07b2fc2fc`; exact release commit `d35741b30077d85ba04babb47cadc7aa36362454`. At this release, npm latest=2.0.0; historical rc=1.2.0-rc.3. GitHub author and committer attribution verified on all three commits since 1.2.0.
- [GitHub release](https://github.com/SmartyJohnway/federal-register-ts/releases/tag/v2.0.0) | [npm 2.0.0](https://www.npmjs.com/package/federal-register-ts/v/2.0.0) | [Main CI](https://github.com/SmartyJohnway/federal-register-ts/actions/runs/52920391731) | [Protected publish](https://github.com/SmartyJohnway/federal-register-ts/actions/runs/52920557358) | [Migration](MIGRATION_2_0.md).

## 2.0.1 - 2026-12-31 - stable, published
- Documentation-only patch: 332/332 dist files byte-identical to published 2.0.0; no API/type/runtime or default behavior changes.
- Both English and Traditional Chinese Production Guides included and linked from the package README; bounded client, pacing, safe diagnostics, agency reconciliation and count/completeness. Canonical subpath resolution and strict/structural tradeoffs clarified.
- 49 suites and 2,135 checks per Node22/24; seven TypeScript points, 126 bilingual guide compile cases, 20 offline guide mocks per runtime, exact public consumer 349/349 files each. All artifact SHA256 values match; prior upstream bounds unchanged.
- Published 2026-12-31 08:51:26 UTC, 229,817 bytes, SHA256 `9cf25338154f6dbf7420be37ee4d7de400160b334b69d3416c823ecd74e1e7b1`; exact release commit `e15b5ca79b1a27e1548243c900011a009ca89ce2`. At this release, npm latest=2.0.1; historical rc=1.2.0-rc.3. Four newly released commits attributed to SmartyJohnway.
- [GitHub release](https://github.com/SmartyJohnway/federal-register-ts/releases/tag/v2.0.1) | [npm 2.0.1](https://www.npmjs.com/package/federal-register-ts/v/2.0.1) | [Main CI](https://github.com/SmartyJohnway/federal-register-ts/actions/runs/52933667148) | [Protected publish](https://github.com/SmartyJohnway/federal-register-ts/actions/runs/52933846662) | [English guide](PRODUCTION_GUIDE.md) | [繁體中文](PRODUCTION_GUIDE.zh-TW.md).

## 2.1.0 - 2026-12-31 - stable, published

- Additive, pure Discovery subpath with four helpers and two import aliases: Public Inspection evidence state, citation parse/grouping and caller-supplied agency catalog ranking.
- 332/332 previous dist entries byte-identical. No new Core route or default behavior, no implicit fetch, no runtime dependency. English / Traditional Chinese Discovery guides include exact observed PI wire field and bounds.
- Final qualification: 49 groups, 2,235/2,235 each Node22/24; seven compiler points, 22 approved declarations, 21 positive and 441 expected negative type diagnostics; Yoshi 58 and Angry Cat 63 independent passes, one documentation observation resolved with two-doc delta only, all 356 dist identical and original reviewer scripts replayed. No public API call in T17-T19 qualification or public RC.
- Published 2026-12-31 12:31:10 UTC, 253,511 bytes, SHA256 `f6bfc7c60cd1b728c0d3e7c8c8e58a9a6a92d8942978d0dbd02ea6070c95a73e`, commit `43fa3aa9b983f7fd0a69d017657863d5980a427d`; at this release npm latest=2.1.0 and historical rc=1.2.0-rc.3. Five newly released commits attributed to SmartyJohnway. Public Node consumers 375/375 each.
- [GitHub release](https://github.com/SmartyJohnway/federal-register-ts/releases/tag/v2.1.0) | [npm](https://www.npmjs.com/package/federal-register-ts/v/2.1.0) | [Main CI](https://github.com/SmartyJohnway/federal-register-ts/actions/runs/52964398362) | [Protected publish](https://github.com/SmartyJohnway/federal-register-ts/actions/runs/52964609715) | [Discovery](DISCOVERY.md) | [繁體中文](DISCOVERY.zh-TW.md).

## Earlier releases

See the [original GitHub releases](https://github.com/SmartyJohnway/federal-register-ts/releases) and [npm version history](https://www.npmjs.com/package/federal-register-ts?activeTab=versions). The stable 1.1.0 [tag](https://github.com/SmartyJohnway/federal-register-ts/tree/v1.1.0) preserves its own historical source and documentation. This index does not rewrite earlier release records.
