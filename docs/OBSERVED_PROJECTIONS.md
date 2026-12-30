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
