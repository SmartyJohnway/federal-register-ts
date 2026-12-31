# 生產環境使用指引：federal-register-ts 2.1.0-rc.1

本指南隨 2.1 增量候選版一同封裝，提供可選用的實務運作方式；不改變 2.0.0 的執行期預設、型別或正式支援矩陣。安裝前請確認 registry 已提供此精確版本。從 1.x 升級請閱讀[遷移指南](MIGRATION_2_0.md)。[English guide](PRODUCTION_GUIDE.md)。

```bash
npm install federal-register-ts@2.1.0-rc.1
```

**從低頻、少量開始。** FederalRegister.gov 是公共服務，不是無限制大量下載或壓力測試的對象。沒有已驗證的通用安全每秒請求數。應用程式預設建議一次僅執行一項請求，使用小頁數、明確預算，並視需要快取。不要對任意資料套用無限制的 `Promise.all`。負載與對抗測試請使用離線 mock，不要打公共 API。若發現限流、IP 停權通知、403 或持續無法使用，立即停止，不要換 IP 或路徑繞過。

## 1. 有明確資源界線的 Client 與安全錯誤摘要

SDK 預設只嘗試一次，沒有預設 timeout、請求 URL 長度限制、回應 body 上限或排程佇列。生產環境請明確選擇設定。以下是起始政策範例，不代表官方配額或記憶體使用保證。需要時可傳入呼叫端自行管理的 `AbortSignal`。

TypeScript 使用 `federal-register-ts/reliability` 等正式子路徑時，請採用 Node16、NodeNext 或 Bundler 的 moduleResolution，搭配相應 module 設定。舊版 node/node10 解析不識別 package exports；暫時無法遷移時，可使用歷史相容路徑 `federal-register-ts/dist/reliability`。TypeScript 編譯成功並不等於 Bundler 執行期已驗收。

全面啟用前，請逐操作確認所選政策。Structural validation 會額外檢查 envelope 與格式，因此可能拒絕上游新增或變更的回應形狀；不使用額外 structural 檢查時，預設已知欄位型別守門仍然有效。Strict URL policy 拒絕 redirect 及不符的有效 origin，合法企業代理的轉址亦可能因此失敗。應先調查，不應盲目關閉政策或繞過型別守門。

```ts
import { FederalRegisterClient } from 'federal-register-ts';
import { classifyHttpFailure, getTransportFailureDetails } from 'federal-register-ts/reliability';

export function productionClient(fetchImpl?: typeof fetch, signal?: AbortSignal) {
  return new FederalRegisterClient({
    baseUrlPolicy: 'strict',
    responseValidation: 'structural',
    ...(fetchImpl ? { fetch: fetchImpl } : {}),
    transport: {
      timeoutMs: 5000,
      maxRequestUrlBytes: 16384,
      maxResponseBytes: 8 * 1024 * 1024,
      retry: { maxAttempts: 2, maxElapsedMs: 12000, baseDelayMs: 500, maxDelayMs: 3000, jitter: 'full' },
      captureHeaders: true,
      ...(signal ? { signal } : {}),
    },
  });
}

export function failureSummary(error: unknown) {
  const classification = classifyHttpFailure(error);
  const details = getTransportFailureDetails(error);
  return {
    category: classification.category,
    status: classification.status,
    rateLimited: classification.status === 429,
    temporarilyUnavailable: classification.status === 503,
    stopReason: details?.stopReason,
    operationOutcome: details?.operationOutcome,
    attempts: details?.attempts.length,
    retryAfter: details?.headers?.['retry-after'],
  };
}

// Caller-owned pacing: one operation at a time, stop on first error.
const pause = () => new Promise<void>(resolve => setTimeout(resolve, 1000));
export async function runSerial<T, R>(
  inputs: readonly T[], operation: (input: T) => Promise<R>, pace: () => Promise<void> = pause,
) {
  const completed: { input: T; value: R }[] = [];
  for (const [index, input] of inputs.entries()) {
    if (index > 0) await pace();
    try { completed.push({ input, value: await operation(input) }); }
    catch (error: unknown) {
      return { completed, failure: { input, ...failureSummary(error) }, unstarted: inputs.slice(index + 1) };
    }
  }
  return { completed, failure: undefined, unstarted: [] };
}

// Example entrypoint; importing this module alone makes no requests.
export async function example() {
  const client = productionClient();
  return runSerial(['2025-12407', '2025-16152'], documentNumber =>
    client.documents.find({ documentNumber, fields: ['document_number', 'title'] }));
}
```

- `maxAttempts: 2` 含首次請求，最多一次符合條件的重試。僅對 HTTP 429/503 重試；500、網路異常、回應型別錯誤、body 超限不自動重試。不要另加無限重試迴圈。SDK 可能在呼叫端收到最終結果前先對首次符合條件的 429/503 重試一次。若是 P6 等服務保護檢查，應完全省略 retry；遇限流或停權通知即止。
- `Retry-After` 接受非負整數秒或 RFC 9110 HTTP 日期。無效、超過延遲上限或預算時，停在最後實際回應，不以更短等待取代提供者要求。Full jitter 作用於指數退避，而非服務端要求的最低等待。服務保護停止不是再次送請求的理由。
- 序列迴圈遇第一個錯誤即停，明確保留尚未開始的項目，不重試失敗項。例示一秒間隔不代表安全配額；依服務端訊號延長或停止。這只管理本佇列，不管理其他程序、Client 或 SDK 內部重試時間；無法強制終止不合作的自訂 Fetch。
- 使用 `classifyHttpFailure` 回報的 status 判斷 429/503；`upstream_http` 是既有分類，不是獨立限流類別。stopReason 是傳輸停止原因，operationOutcome 是解碼或操作結果。沒有診斷資料就保留 undefined。HTTP 404 本身不代表語意上不存在。
- 不要直接記錄完整 error、rawText、任意 message、URL 或政府回應 body。原始錯誤可能含提供者內容；分類與選定診斷欄位較安全，但不是通用遮蔽器。僅在必要且獲授權時另存原始證據。
- 資源限制約束編碼後 URL 與解碼後 body 的取得（含錯誤 body），不保證壓縮前後傳輸量或整體記憶體。參閱[傳輸可靠性](TRANSPORT_RELIABILITY.md)。

## 2. Agency 批次查詢：以實際回傳 ID 對帳

`documents.findMany` 可能回傳 `errors.not_found`；`agencies.findMany` 回傳陣列，上游可能不回某些機構而沒有錯誤 envelope。對帳時明確選取 id。不可以自行捏造上游 not_found，也不可把無法識別的列當作不存在的證明。

```ts
import { FederalRegisterClient } from 'federal-register-ts';

type AgencyRow = { readonly id?: number | null | undefined };
export function reconcileAgencyIds(requested: readonly number[], rows: readonly AgencyRow[]) {
  const wanted = new Set(requested);
  const seen = new Set<number>();
  const unexpected = new Set<number>();
  const duplicateResponseIds = new Set<number>();
  let unidentifiedRows = 0;
  for (const row of rows) {
    const id = row.id;
    if (typeof id !== 'number' || !Number.isSafeInteger(id) || id < 1) { unidentifiedRows++; continue; }
    if (seen.has(id)) duplicateResponseIds.add(id);
    seen.add(id);
    if (!wanted.has(id)) unexpected.add(id);
  }
  return {
    observedIds: [...wanted].filter(id => seen.has(id)),
    notObservedIds: [...wanted].filter(id => !seen.has(id)),
    unidentifiedRows,
    unexpectedIds: [...unexpected],
    duplicateResponseIds: [...duplicateResponseIds],
    // Counts/identity reconciliation only; NOT proof of nonexistence.
    semanticAbsenceEstablished: false as const,
  };
}

export async function agencyExample(client: FederalRegisterClient) {
  const ids = [145, 492] as const;
  const rows = await client.agencies.findMany({ ids, fields: ['id', 'name', 'slug'] });
  return reconcileAgencyIds(ids, rows);
}
```

notObservedIds 僅表示未觀測到；有充分理由才重新查核。無 ID 列、意外 ID 或重複 ID 均不得推定完整覆蓋。不能捏造缺少資料，也不能按照陣列順序對齊。Agency 清單的 json_url 是可選的索引附加欄位，不是有效的可選取 AgencyField。

## 3. 提供者回報筆數、實際擷取列與完整性

2026-12-31 一次有限官方觀測中，相同未篩選查詢（per_page=1）的一般 count 是 10,000，metadata-only count 是 1,015,953，且 metadata-only 沒有 results。這只是該次上游回報數值，不是通用上限或正式法規紀錄總數。Metadata-only 回應不會逐份掃描文件。

```ts
import { FederalRegisterClient } from 'federal-register-ts';

type SearchObservation = { readonly count?: number | undefined; readonly results?: readonly unknown[] | undefined };
export function searchObservation(value: SearchObservation, metadataOnly: boolean) {
  return {
    providerReportedCount: typeof value.count === 'number' ? value.count : undefined,
    retrievedRows: Array.isArray(value.results) ? value.results.length : 0,
    rowsObserved: Array.isArray(value.results),
    metadataOnly,
    completeCoverageEstablished: false as const,
  };
}

export async function countExample(client: FederalRegisterClient, pace = () => new Promise<void>(resolve => setTimeout(resolve, 1000))) {
  const ordinary = await client.documents.search({ perPage: 1, conditions: { term: 'steel' } });
  await pace();
  const metadata = await client.documents.search({ perPage: 1, conditions: { term: 'steel' }, metadataOnly: true });
  return [searchObservation(ordinary, false), searchObservation(metadata, true)];
}
```

需要分頁擷取、明確頁數／項目／時間上限、去重與可追溯停止原因時，優先採用獨立的 `researchDocuments` helper。結果 complete 指該查詢有限範圍內的觀測對帳，不等於法律資料完整。只跟隨符合政策的上游 next link；尚未確認的 search_after_cursor 不屬於 Core 支援的請求能力。Metadata 無資料列不代表零筆命中。參見[證據與研究](EVIDENCE_RESEARCH.md)。

## 4. Typed validation、Structural validation 與 Raw responses

預設 JSON 模式檢查已知且實際存在的欄位型別。只有未知鍵的物件仍可能通過；responseValidation: 'structural' 增加必要 envelope 與格式檢查，例如搜尋需有 count。缺席、明確 null 和 unknown 不同。明確使用 rawResponses 時，JSON 型別為 unknown，仍需遵守 HTTP、請求與傳輸政策，不存在隱藏的 fallback。JSONP 回傳字串，絕不執行；structural 模式會檢查支援的 wrapper 與 JSON 形式。

上游契約可能漂移。2026-12-31 的有限觀測中 topics.suggestions 回 HTTP 500，2026-09-22 也曾觀測到；不宣稱永久故障。已知圖片識別 TRUMP 的 .json 路由成功，最新樣本有新增時間欄位；不代表所有識別都成功或新增了 SDK 型別欄位。Site notification 尚未確認有效部署識別。OpenAPI enum、邊界與實際回應可能不一致，不能把單一上游樣本當成完整 schema。請鎖定版本並保存來源與上下文證據。

以上屬運作建議，不變更 SDK 公開契約。不保證特定低頻安全值、法律資料完整性或上游 SLA。


[Discovery 與實務採用](DISCOVERY.zh-TW.md).
