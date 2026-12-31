# 2.0 wire contract

This document describes the 2.0.0 runtime contract, unchanged in 2.0.1, not a claim of registry availability or complete upstream schema certification. 54 canonical operations and 44 JSONP companions retain their request routing. The generated wire registry is the single source for declared known field domains and the default typed validator. Unobserved or contradictory nested data remains unknown, not invented. The 15 projection methods infer selected known fields; every upstream-omittable field is optional, explicit null is distinct, extra fields are retained and never normalized away. CFR part preserves string or number or null, including leading zeros. Three additional Document fields are admitted by the selector; actual direct evidence is for documents.find, not all provider routes.

## Usage

```ts
import { FederalRegisterClient, rawResponses, FederalRegisterResponseShapeError } from 'federal-register-ts';
const client = new FederalRegisterClient();
const doc = await client.documents.find({documentNumber:'2025-12407',fields:['title','cfr_references','page_views']});
const part = doc.cfr_references?.[0]?.part;
if (typeof part === 'string') console.log(part);
else if (typeof part === 'number') console.log(part);
if (Object.hasOwn(doc,'page_views')) console.log(doc.page_views);
const raw = await rawResponses(client).request('documents.find',{documentNumber:'2025-12407'});
// raw is unknown, use independent narrowing.
```

Default JSON validation checks the expected response domain and every known present typed field, including unrequested ones. It does not mandate optional fields or certify legal meaning. Structural mode adds format and operation checks. Explicit Raw dispatch is not an automatic fallback or extra request: JSON is unknown, text is the transport-decoded string, request and transport safety and HTTP error classification remain. Raw is not original HTTP bytes. Read [response validation](RESPONSE_VALIDATION.md) and [projection contracts](OBSERVED_PROJECTIONS.md).

## Major changes
Unknown constructor options and inherited/non-data parameters are rejected; strictOptions:false is retired. Canonical credential-free HTTP(S) base URL is mandatory; internal repeated path separators are retained, trailing separators are removed before operation joining, and conventional single-separator paths are recommended; explicit baseUrlPolicy:'strict' additionally requests redirect:error and checks effective URL. Safe JSONP callback grammar is default; SDK never executes response code. Transport timeout, byte limits, retry, header capture and Evidence remain opt-in. For untrusted or potentially large responses, choose explicit maxRequestUrlBytes, maxResponseBytes and timeoutMs as appropriate for the application (for example, 16384 encoded URL bytes, 8 MiB decoded body and 5000 ms). Defaults intentionally impose no size cap or timeout; these controls are not a total process-memory bound, provider limit or guarantee that a non-cooperative custom Fetch stops. Evidence V1 schema, research separation and precise error evidence are retained. Root exports existing error classes plus rawResponses; canonical subpaths and the historical dist entrypoints use one CommonJS implementation. Deep compatibility getters are not validated wire models: some previously falsely precise attributes now expose unknown, requiring explicit narrowing. See [migration](MIGRATION_2_0.md), [transport](TRANSPORT_RELIABILITY.md) and [compatibility](COMPATIBILITY.md).

No new endpoint, upstream cursor dispatch, schema invention, deployment, or public release is implied. Archived evidence is finite; upstream behavior can change. No assumption of legal truth follows from a passing validator.
