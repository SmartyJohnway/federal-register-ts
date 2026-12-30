# Observed projections (Phase 3A candidate)
This is an additive, opt-in interface; the legacy client and its explicit generic signatures retain their original behavior. The package intentionally has no exports-map restriction, so use the documented optional entrypoint `federal-register-ts/dist/projections`.

```ts
import { FederalRegisterClient } from 'federal-register-ts';
import { observedProjections } from 'federal-register-ts/dist/projections';
const projected = observedProjections(new FederalRegisterClient());
const item = await projected.documents.find({
  documentNumber: '2025-12407', fields: ['title', 'cfr_references', 'explanation'],
});
// title: string | undefined; missing is not null; cfr part may be string.
console.log(item.title, item.cfr_references?.[0]?.part, item.explanation);
```

The 15 methods cover document search/find/batch/citation, public inspection search/current/availableOn/find/batch, agency list/find/batch/suggestions and topic suggestions. Selected fields infer a key union; all known projected keys are optional because upstream may omit a field even when requested. No fields means a conservative known-field map, not a promise of exhaustive returned fields. The citation response also permits citation; agency index also permits json_url. An empty field list follows the legacy serializer and selection inference is conservative. Existing default caller types and wire requests remain unchanged. A string CFR part is preserved exactly, including leading zeros; no normalization or inferred missing/null conversion occurs.

This view does not validate a complete response schema. It reuses the client's existing decoders and error classes, does not copy/filter values, and sends the same single request. Unknown upstream fields may exist at runtime even if not statically advertised. Explicit field mismatches fail compilation with this view; legacy generics continue their documented behavior. Route-aware validation and separately versioned Evidence are distinct opt-in Phase 3 features.

## Known F3 legacy compatibility boundary
The legacy root declaration is **not an accurate guarantee of all actual wire values**. Two archived official HTTP 200 document samples (2025-12407 and 2025-16152, December 29 2026, 48 root keys each) contain string CFR parts, include not_received_for_publication, page_views and regulation_id_number_info despite legacy default exclusions, and omit agency_names, docket_id, excerpts and president despite legacy default presence assumptions. This is a known legacy type defect. Do not coerce "060" to 60, cast away the mismatch, or assume every requested field is returned. Treat missing, explicit null and unknown/unverified as separate states.

For new data-sensitive work, use observedProjections with the optional structural policy (selective observed validation, not a full validated wire schema):

```ts
import { FederalRegisterClient } from 'federal-register-ts';
import { observedProjections } from 'federal-register-ts/dist/projections';
const projected = observedProjections(new FederalRegisterClient({ responseValidation: 'structural' }));
const doc = await projected.documents.find({ documentNumber: '2025-12407', fields: ['title', 'cfr_references', 'page_views'] });
const part = doc.cfr_references?.[0]?.part;
if (typeof part === 'string') console.log(part); // preserve lexical identity
else if (typeof part === 'number') console.log(part);
else console.log('null or absent; inspect field presence when distinction matters');
```

The 1.2 compatibility line retains the old root declarations to avoid a hidden breaking compile-time change. A separately qualified major migration is planned to replace those guarantees with honest wire-observed defaults; 1.2.0 does not claim F3 is completely repaired. Observed projections do not filter additional raw fields or certify completeness.
