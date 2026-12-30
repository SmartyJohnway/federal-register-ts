# Reusable release qualification contract (candidate)
The dispatch is a future, separately approved release entrance. Local validation does not authorize a GitHub main merge, workflow dispatch, tag, npm staging or publication.

## Required dispatch binding
Provide the exact reviewed package version (stable x.y.z -> latest; x.y.z-rc.n -> rc), Git commit (40 hex), qualified tarball SHA256 (64 hex), and observed latest/rc dist-tag values (or explicit ABSENT). Set publish=false for qualification. Registry responses must be complete and the target version absent; the intended tag must advance. No generic "latest" artifact or automatic release target discovery. Candidate SHA must be based on the exact reproducible tarball and actual pinned toolchain, not inferred from source.

The qualification job checks exact commit and package metadata, registry state, npm CLI pin, build, regression, typecheck, package allowlist and artifact digest. No publication permission in this job. The stage job is conditional on explicit publish=true and main, uses the npm-release environment and OIDC, and repeats commit, bytes and live registry verification immediately before the one staging command.

## Authorization and limitations
Before any actual deployment, Owner must approve exact release target, commit, artifact SHA and prior registry state, and verify actual GitHub environment protection (required reviewer and branch restriction) and npm trusted publisher configuration. The environment declaration alone is not proof of protection. The workflow is not a substitute for independent black-box acceptance or reproducibility evidence. A changed registry, digest, commit or package metadata fails closed; require a new qualification decision. The npm staging action is not a promise of public publication and requires its existing external approval flow. Never assume a failed registry request means a version is absent.

## Local checks
Run test:ci, typecheck, build, exact local pack, release-gate unit tests for plan/registry/artifact, audit-workflow-injection.js and audit-tarball.js against exact tarball. Check Node22/24 and all supported TypeScript compile consumers on the frozen candidate. Static YAML/logic verification does not prove a live GitHub run, actual environment protection, or registry state. No npm publishing is part of the candidate verification.

The pack metadata gate validates one exact package name, version and filename; it accepts the observed npm 11 array and npm 12 keyed-object output shape, never a multiple-package result. Registry inspection accepts the observed npm 11 object and npm 12 one-result array. Ambiguous or mismatched responses fail closed.

The 1.2 package includes an exact allowlist of public documentation files (no broad docs directory). The tarball gate checks mandatory docs, package.version and README candidate identity, local documentation-link closure, and rejects unlisted docs/source/config. The packaged files are the authoritative API guide for that exact installed version.
