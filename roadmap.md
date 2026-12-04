# Pharmaceutical laboratory platform

- [x] Phase 1 foundation: accounts, profiles, role-controlled project/formulation/batch creation, private immutable original-file access, creation audit records, tests and setup notes.
- [x] Phase 2 core (re-verified; pre-save import check for unsupported formats, missing columns and invalid values added): mapped CSV/TXT/XLSX HPLC imports, linear calibration and drug-amount-per-unit assay with preserved provenance. Optional model/metadata extensions are documented as deferred.
- [ ] Phase 3 (next, awaiting dissolution calculation basis from owner): dissolution imports, configurable correction, validated metrics and f2 checks.
- [ ] Phase 4: traceable exports, comparisons, review and administration.
- [ ] Phase 5: golden datasets, integration verification and validation documents.
- [ ] Phase 6: optional validated-data ML module, disabled by default.

Current scope completed: Phase 2 core. Verified 31 tests, authenticated stored-original → mapped import → calibration → assay → reload → audit flow, XLSX worksheet and invalid-import reports, and mobile width. Acceptance criteria remain explicit operator inputs; formal method validation is not claimed. Phase 1 foundation is verified. Account role provisioning for real users needs the owner to identify the first administrator; no self-assignment is allowed. Phases 3–6 are future scope, not unfinished background jobs. Weighted/quadratic models and advanced metadata checks remain deferred extensions. The hosted app uses TanStack Start and Lovable Cloud rather than Python/FastAPI; Docker Compose with a Python backend is not implemented.
## Merged from Spectrum Assay Studio
- [x] UV–Vis, DSC/TGA, HPLC and dissolution analysis tools, AI assistant with grounding checks, AI model connection page (Hugging Face / local).
- [ ] Bundled reference datasets: waiting on the owner to upload the four CSV files (they belonged to the other project).
- [x] Batch results + comparison on existing batch records (/batch-compare), CSV exports for comparisons, sample results and analysis tools.
- [ ] Default shared admin login (admin1/admin1) declined for security; first administrator must be a named account the owner identifies.
