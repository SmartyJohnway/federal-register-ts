# Inferred field projections (2.0 candidate)

Root methods infer the selected key union from the actual fields argument. All known projected keys are optional when the provider may omit them; without fields the return is a conservative known-field map. Explicit null and absent values differ. Additional runtime fields are preserved, not advertised as validated unknown properties. The 15 methods cover document search/find/batch/citation, public inspection search/current/availableOn/find/batch, agency list/find/batch/suggestions and topic suggestions. Citation can also contain citation; agency index can contain json_url. Empty fields retain serializer behavior and conservative inference.

```ts
import { FederalRegisterClient } from 'federal-register-ts';
const client = new FederalRegisterClient();
const item = await client.documents.find({
  documentNumber: '2025-12407', fields: ['title','cfr_references','page_views']
});
const part = item.cfr_references?.[0]?.part;
if (typeof part === 'string' || typeof part === 'number') console.log(part);
```

The historical observedProjections(client) remains an alias of the same client, not a new request or copy. Import from federal-register-ts/projections or the historical dist/projections. Unlike 1.2, the root now uses the honest default model. Two archived official samples contained string CFR part and fields previously excluded by legacy typings. Do not coerce lexical values or assume default/requested field presence. Unknown nested structures remain unknown. Default typed validation checks known present JSON fields even when unselected; structural is an additional opt-in layer, not full schema certification. Explicit rawResponses returns unknown JSON or decoded text without static guarantees. See [migration](MIGRATION_2_0.md), [validation](RESPONSE_VALIDATION.md), [contract](V2_CONTRACT.md).
