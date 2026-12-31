# Default typed and opt-in structural response validation (2.0 candidate)

```ts
import { FederalRegisterClient, FederalRegisterResponseShapeError, rawResponses } from 'federal-register-ts';
const fr = new FederalRegisterClient(); // typed gate
const structural = new FederalRegisterClient({ responseValidation: 'structural' });
```

The normal JSON path preserves the existing HTTP decoder/classifier, then checks the response domain and known present wire-field types from the generated registry. Unknown extra fields are retained, omitted fields stay omitted, null is never synthesized. Known fields are checked even if not requested. Batch normalization and partial errors preserve their established behavior; citation requires its actual envelope. Metadata-only search has no results field. Shape error has operation, stable structural location, expected category and status; it does not include arbitrary map keys or raw content. It is also available from federal-register-ts/validation.

Structural additionally validates operation-specific requirements and text formats: CSV record quoting and column shape (category-count CSV has separate grammar), RSS bounded structural checks rejecting DTD, matching JSONP callback wrappers and JSON with documented route-specific bare JSON exceptions. No callback execution. All text methods return original transport-decoded strings, not original HTTP bytes. This is not a full XML parser, full authoritative schema, or legal-data certification.

rawResponses(fr).request(operation, params) is explicit: JSON unknown, decoded text string; same request validation, transport and non-success HTTP classification. It does not silently weaken normal validation or retry after a shape error. See [contract](V2_CONTRACT.md), [transport](TRANSPORT_RELIABILITY.md).
