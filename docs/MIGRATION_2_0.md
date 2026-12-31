# federal-register-ts 1.2.0 → 2.0 migration guide (2.0.x package contract)
1.2.0 is the migration baseline. Confirm exact target-version registry availability before registry installation. These changes are intentional major compatibility changes; migration examples are tested against the exact qualified artifact.
## 1. Field inference instead of explicit generic claims
Old unsafe `client.documents.find<"title">({ documentNumber: id, fields: ["abstract"] })` could compile while requesting abstract. In 2.0 use:
```ts
const doc = await client.documents.find({ documentNumber: id, fields: ["title", "cfr_references"] });
if (typeof doc.title === "string") console.log(doc.title);
for (const ref of doc.cfr_references ?? []) {
  const part = ref.part;
  if (typeof part === "string") console.log(part); // preserve "060"
  else if (typeof part === "number") console.log(part);
}
```
Never silently parse part as number. Fields genuinely omitted stay missing; explicit null preserved. Empty field arrays mean default wire projection; maybe-empty dynamic arrays expose union of possible keys (all optional). Root default no longer claims absent data. Select fields explicitly to access them in static types; extra provider values retained, not invented.
## 2. Search/issue/batch branches
```ts
const metadata = await client.documents.search({ metadataOnly: true });
if (typeof metadata.count === "number") console.log(metadata.count);
const search = await client.documents.search({ fields: ["title", "document_number"] });
for (const item of search.results ?? []) { /* presentation only, not proof of completeness */ }
const batch = await client.publicInspection.findMany({ documentNumbers: ["2026-26659", "2026-99999"] });
const missing = batch.errors?.not_found ?? [];
```
These sample IDs were historical actual partial lookup evidence; do not run negative probes for routine examples or assert current availability. Citation responses require source-supported count/results envelope; an anomalous bare single object is a typed response error rather than an invented batch. Date/PI issue timestamps and optional nested values must be narrowed.
## 3. Explicit raw escape
```ts
import { rawResponses, FederalRegisterResponseShapeError } from "federal-register-ts";
const raw = await rawResponses(client).request("documents.find", { documentNumber: id });
if (typeof raw === "object" && raw !== null && "title" in raw && typeof raw.title === "string") console.log(raw.title);
```
This single operation-dispatch escape uses the same exact request and transport/security policies; valid JSON is unknown, text is string. It never skips HTTP error classification, never coerces, never automatically retries a typed failure or bypasses bounds. A separate explicit raw request is the caller's action. No general-purpose unscoped URL fetch.
## 4. Error compatibility and stronger defaults
Existing HTTP classes are preserved; `status` body values are numeric, search error map values unknown. Narrow with `typeof` or `Array.isArray`; classify upstream HTTP status without inferring permanent semantic absence. Default JSON typed guard raises existing response-shape diagnostic for invalid known value; optional structural mode adds route semantics. Unknown extra fields and source-only unknown domains remain preserved.
Remove `strictOptions:false`; omitted/true strict own-data inputs. Use canonical credential-free baseUrl (internal repeated path separators are retained; prefer a conventional single-separator path); move auth to caller-controlled fetch. Explicit `baseUrlPolicy:"strict"` continues enforcing redirect:error; ordinary default fetch call arity remains one argument unless explicit policy. Safe JSONP callback grammar default, no legacy unsafe callback override. JSONP remains exact string, never execute. Retry/timeout/size/header policies stay opt-in; configure explicit URL/body limits and timeout for untrusted sources; invalid or too-long Retry-After stop reasons unchanged. Full decoded rawText remains available on existing errors unless explicit resource limit stopped body; not original compressed wire. Do not log secrets.
## 5. Public package imports
Prefer root and `federal-register-ts/projections`, `/validation`, `/reliability`, `/evidence`, `/research`. Existing `dist/*` paths from 1.2 remain resolution-compatible, not a contract for unsupported internal/deprecated methods. The 2.0 root adds existing error classes by same identity and rawResponses; no new mandatory dependency. Existing observedProjections import is compatibility alias of the corrected typed root, not a duplicate schema. No native dual ESM/browser claim; consult CJS/Node ESM consumption examples.
## 6. Evidence and bounds
Roadmap: 39/55 original unknown fields obtained actual wire, 16 not fully observed. Unknown stays unknown; nested RegulationsGovInfo.dockets not an established wire field, use Document root dockets. Source-only candidates are not deployed proof. Evidence V1 schema unchanged, no automatic capture: typed gate is not synonymous with legacy structural validation status. Research remains independent opt-in with explicit incompleteness. Do not interpret upstream data availability or legal validity from SDK shape alone.


## 7. 繁體中文移轉摘要
2.0 不再將缺席欄位視為必填，不再將 CFR part 字串轉為數值。根入口由傳入 fields 推導型別，使用者需要區分 undefined、null、unknown，並對可能不存在的結果做防禦性處理。預設型別檢查會拒絕不符合已知線上資料契約的值；如需原始 JSON，明確使用 rawResponses(client).request，回傳 unknown，而非偷偷回退。建構子拒絕未知、繼承、非資料屬性選項；baseUrl 需為無憑證的 canonical URL；JSONP callback 預設安全語法且永不執行回傳字串。Transport 上限、重試、timeout、Evidence 與 Research 仍由使用者選擇啟用。原 dist 匯入保留，建議採新的 canonical subpath。舊深層 getter 的未驗證欄位改為 unknown；須自行 narrowing。所有變更必須通過獨立候選版本驗收，本文件說明 2.0 契約；實際發布狀態以公開 Registry 與發布收據為準。
