# Discovery 與實務採用 — 2.1.0

**版本專屬文件。** 安裝前請獨立確認 registry 是否提供精確版本；文件本身不代表已發布。可選的 discovery 子模組為增量功能，現有 Core 方法、投影、Raw Responses、Evidence V1、Research、錯誤語意及傳輸預設保持不變。

- [English](DISCOVERY.md) · [生產指引](PRODUCTION_GUIDE.zh-TW.md) · [API Reference](API_REFERENCE.md)
- TypeScript 使用 NodeNext、Node16 或 Bundler 解析時採用 `federal-register-ts/discovery`。舊 node 解析可使用 `federal-register-ts/dist/discovery` 相容路徑，指向同一實作。其他新增的內部路徑並非公開入口。
- 四個函式都是同步的純函式：不送 HTTP、不自動 fallback、不重試、不快取、不讀取時鐘、不建立定時器、不修改輸入。以下範例內的既有 Client 請求由呼叫端**明確發起**，不會自動執行。請依生產指引用有限資源設定與序列節奏，負面測試與壓測只能使用離線 mock。

## 1. Public Inspection：以證據判斷狀態

普通搜尋、指定日期與目前刊登期是不同路由／模式。不要讓 ordinary search 強制要求 available_on 或混用期別查詢與篩選條件。Current 代表最新可取得期別，未必是今天；既有 client 不能針對 current 分頁。2026-12-31 一次實際觀測 HTTP 200、count 為0、results 缺席且有上游不可用訊息；前一日指定期別則提供77列。更早普通搜尋在不含 available_on 時也曾回傳非空結果。零回報不代表沒有文件符合。

```ts
import { FederalRegisterClient } from 'federal-register-ts';
import { analyzePublicInspection } from 'federal-register-ts/discovery';

export async function inspectSearch(client: FederalRegisterClient) {
  const source = await client.publicInspection.search({
    conditions: { specialFiling: true }, perPage: 1,
    fields: ['document_number', 'filing_type'],
  });
  return analyzePublicInspection(source, { mode: 'search' });
}

export async function inspectDate(client: FederalRegisterClient, requestedDate: string) {
  const source = await client.publicInspection.availableOn({
    availableOn: requestedDate, fields: ['document_number', 'filing_type'],
  });
  return analyzePublicInspection(source, { mode: 'availableOn', requestedDate });
}
```

**原始 wire 範例（一般搜尋）。** 受辨識的不可用訊息欄位為 `meta.pil_unavailability_message`，不是 `meta.message`。2026-12-31 封存回應為 HTTP 200、`count: 0`、該欄位含非空白字串，且沒有 `results` 欄位。最小示意 envelope 為 `{"count":0,"meta":{"pil_unavailability_message":"Provider reports the public inspection list unavailable."}}`。搭配 `{ mode: "search" }`，會得到 `UPSTREAM_REPORTED_UNAVAILABLE`、present 的 `unavailabilityMessage` 與 absent 的 `retrievedRows`。不得從 404、時鐘、一般訊息或零筆 count 自行捏造此標記。辨識到的訊息與正數 count／非空結果並存為衝突；受辨識欄位格式錯誤則為 unknown/invalid。此為已觀測之上游證據，不是服務時窗或永久 wire 契約的保證。

context 必須明示與實際呼叫相符的模式；普通 metadata-only 搜尋明示 metadataOnly: true。狀態：
- UPSTREAM_REPORTED_UNAVAILABLE：上游明確非空訊息、沒有正 count 或非空列。不可自行固定時窗或偷偷查其他模式；訊息與資料矛盾則 CONFLICT。
- OBSERVED_ISSUE_SNAPSHOT：指定日期／current 的回應 count 與觀測列數一致，至少一個有效含時區時間戳。不能保證實際期別等於請求日期，更不是法律資料全集。
- OBSERVED_ROWS：實際取得列，而非總筆數。EMPTY_WITHOUT_SNAPSHOT：指定日期／current 空 envelope 且沒有可確認時間戳，原因未知。
- PROVIDER_REPORTED_ZERO：普通搜尋回報 count0，並非語意不存在的證明；COUNT_ONLY：明確 metadata-only。
- UNKNOWN／CONFLICT 保留不完整、異常及相互矛盾的證據。

Observation 明確區分 absent、invalid、present；present 時間戳可能為 null。不捏造 results 或時間戳，不把 invalid 自動換成值。上游 shape 異常不新創 HTTP 錯誤類。context 無效拋既有 RequestValidationError，不回顯原始值。分析前若 SDK HTTP／transport 已拋錯，使用既有分類器處理；本 helper 不攔截亦不重新解讀 404。JSONP 與其他格式不是 PI JSON envelope。現行 filedAt 僅日期契約不改；今日再次開窗及實際部署篩選細節仍有界。

## 2. Citation：解析並保留所有跨頁結果

聯邦公報同一頁可能同時是某份文件的起頁與另一份文件的終頁。一次有限官方查詢 91 FR 69532 確認回兩份文件，其中一份 STARTING、一份 SPANNING。傳入原始 typed response，而非已改成單一文件的資料。若傳入 raw unknown JSON，型別仍保留 unknown。

```ts
import { FederalRegisterClient } from 'federal-register-ts';
import { parseFrCitation, analyzeCitationMatches } from 'federal-register-ts/discovery';

export async function citationExample(client: FederalRegisterClient, input: string) {
  const citation = parseFrCitation(input);
  const source = await client.documents.findByCitation({
    citation, fields: ['document_number', 'title', 'volume', 'start_page', 'end_page'],
  });
  return analyzeCitationMatches(source, citation, { scope: 'single' });
}
```

解析文法為 ASCII 正整數（safe integer、無前導零）、ASCII 空白／tab 分隔、FR 大小寫不拘；最多128 UTF-16 code units。不合法格式、多行、非 ASCII 空白、小數／指數、超界及含糊值皆本地拒絕，錯誤不回顯原文。原物件形式查詢不變。明確分析多引用 envelope 時，scope: 'batch'；依實際數字 volume/start/end 分類，而非陣列順序或 citation 字串。STARTING、SPANNING、UNKNOWN、OUTSIDE_REQUEST、CONFLICT 按原順序及列索引分類。保留重複列及原 envelope，兩種命中可能都有意義，不自動挑第一筆。
- 精確的上游 not_found marker 才可判 UPSTREAM_REPORTED_NOT_FOUND，並非法律不存在。Count 不符、範圍矛盾、marker 與命中並存 → CONFLICT；頁證據缺少或無效→UNKNOWN 列與未完整狀態。空結果不是404或不存在證明。既有 Core、Raw、JSONP 契約不變。
- Helper 不自動注入 fields；範例已明確選取分類所需欄位。

## 3. Agency 探索：顯式 catalog 與本地排名

既有 agencies.suggestions 為上游 typeahead。已封存上游原始碼採用 name/short-name 匹配並限制10列，實際部署行為不作保證。明確呼叫並縮小 fields；空 term 與缺 term 的既有行為不改。如果要建立本地 catalog，明確取得或由呼叫端提供，不新增遠端搜尋路由。

```ts
import { FederalRegisterClient } from 'federal-register-ts';
import { filterAgencyCatalog } from 'federal-register-ts/discovery';

export async function discoverFromCatalog(client: FederalRegisterClient, query: string) {
  const catalog = await client.agencies.list({ fields: ['id', 'slug', 'name', 'short_name'] });
  return filterAgencyCatalog(catalog, query, {
    provenance: { kind: 'agencies.list' }, maxMatches: 20,
  });
}

export async function discoverFromTypeahead(client: FederalRegisterClient, term: string) {
  return client.agencies.suggestions({ term, fields: ['id', 'slug', 'name', 'short_name'] });
}
```

排名依序為正規化後精確 slug、精確 short name、精確 name、前綴、同一欄包含全部查詢 token 的前綴。僅匹配時做 NFKC／小寫／分隔符合併，不用 edit distance 或翻譯。相等按原 index 不自動選第一。保留原列，明示重複 ID、缺失／無效 ID、部分可用及不可用列、命中總數／已回傳／截斷與最高分同分。Provenance 由 caller 提供，不能宣稱獨立核證。本地 maxRows=10000、maxMatches=20，範圍1..10000及1..1000。查詢最大128、名稱欄1024 UTF-16 code units，拒控制字元、孤立 surrogate、空查詢。在掃描前拒異常 options/catalog，不以偷偷截斷取代拒絕。400 時不猜無效 slug；404 只依現有分類，不推論法律不存在。

## 4. 行政命令、留言與語意邊界（既有 Core，不新增 API）

明確選擇刊登年還是簽署年，不等同。既有 executiveOrderNumbers 字串條件及 subtype 可用；歷史 includePre1994Docs 受供應端／功能旗標影響。保留字串編號、null、missing。歷史 deep normalized getter 是不同契約。全文命中不能證明案件身分、法律適用或留言資格。

```ts
import { FederalRegisterClient } from 'federal-register-ts';

export async function executiveOrdersByPublicationYear(client: FederalRegisterClient, year: number) {
  return client.documents.search({
    conditions: { types: ['PRESDOCU'], presidentialDocumentTypes: ['executive_order'], publicationDate: { year } },
    fields: ['document_number', 'title', 'executive_order_number', 'publication_date', 'signing_date', 'subtype'],
    order: 'newest', perPage: 10,
  });
}

export async function commentCandidates(client: FederalRegisterClient, term: string) {
  return client.documents.search({
    conditions: { term, acceptingComments: true },
    fields: ['document_number', 'title', 'comments_close_on', 'comment_url'],
    order: 'newest', perPage: 5,
  });
}
```

留言資格、截止日期以實際資料核對；NOTICE／PRORULE 本身不足以推論資格。與網站比較應明確使用排序及必要搜尋類型，網站可能採不同預設。單一 effective_on 未必列出分段生效例外，必要時回到官方 DATES／全文。Abstract 斷行與網頁 SUMMARY 可能不同。回報的 count 與實際擷取列分別處理；這些是來源或呈現語意差異，不應偷偷改寫資料。

## 5. 安全與解讀

Helper 只用自有資料屬性讀取所需欄位，拒不合法 options，不執行 getter。分析無效 provider 形狀回不確定狀態，陣列須密集。純分析最多10,000列，超限標 limit_exceeded UNKNOWN 而非偷偷截斷。非合作 Proxy trap 不屬安全沙箱承諾；不保證整體記憶體或法律全集。凍結自身建立的衍生結構，不凍結來源，保留原 reference；呼叫後如果修改 source，分析即過期。source、provider message、sourceRef 並非 log sanitizer。建議僅記錄選定 state/reason/count，另依授權保存原始證據。

不新增預設請求限制、queue、timeout、retry、錯誤子類或上游監控。參閱[生產指引](PRODUCTION_GUIDE.zh-TW.md)及[證據與研究](EVIDENCE_RESEARCH.md)採有界使用；實際來源、操作與資料型別證據優先，不把未知當事實。

解析函式回傳全新可修改的 Core 引用查詢參數；分析函式複製並凍結自身的引用證據。
