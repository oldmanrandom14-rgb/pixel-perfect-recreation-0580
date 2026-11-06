# Pharmaceutical laboratory platform

- [x] Phase 1 foundation: accounts, profiles, role-controlled project/formulation/batch creation, private immutable original-file access, creation audit records, tests and setup notes.
- [ ] Phase 2: mapped HPLC imports, verified calibration and assay calculations.
- [ ] Phase 3: dissolution imports, configurable correction, validated metrics and f2 checks.
- [ ] Phase 4: traceable exports, comparisons, review and administration.
- [ ] Phase 5: golden datasets, integration verification and validation documents.
- [ ] Phase 6: optional validated-data ML module, disabled by default.

Current scope: Phase 2 HPLC. Implement mapped CSV/TXT/XLSX original imports, validation reports, unweighted linear calibration, explicit method criteria, and drug-amount-per-unit assay with immutable provenance. Verify calculation tests and the authenticated stored-original → mapped import → calibration → assay flow. Phase 1 foundation is verified. Account role provisioning for real users needs the owner to identify the first administrator; no self-assignment is allowed. Phases 3–6 remain deferred. The hosted app uses TanStack Start and Lovable Cloud rather than Python/FastAPI; Docker Compose with a Python backend is not implemented.