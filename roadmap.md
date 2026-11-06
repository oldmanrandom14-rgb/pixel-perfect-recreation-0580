# Pharmaceutical laboratory platform

- [x] Phase 1 foundation: accounts, profiles, role-controlled project/formulation/batch creation, private immutable original-file access, creation audit records, tests and setup notes.
- [ ] Phase 2: mapped HPLC imports, verified calibration and assay calculations.
- [ ] Phase 3: dissolution imports, configurable correction, validated metrics and f2 checks.
- [ ] Phase 4: traceable exports, comparisons, review and administration.
- [ ] Phase 5: golden datasets, integration verification and validation documents.
- [ ] Phase 6: optional validated-data ML module, disabled by default.

Current scope: Phase 1 foundation. Verified sign-in, record creation, original upload/checksum/unchanged download, reload persistence, creation audit and sign-out end-to-end with test records. Tests: 13 passing. Account role provisioning for real users needs the owner to identify the first administrator; no self-assignment is allowed. Scientific formulas/acceptance criteria need explicit method inputs before Phases 2/3. Remaining phases are deferred, not complete. The hosted app uses TanStack Start and Lovable Cloud rather than Python/FastAPI; Docker Compose with a Python backend is not implemented.