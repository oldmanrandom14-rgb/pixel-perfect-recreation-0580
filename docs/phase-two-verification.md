# Phase 2 HPLC verification boundary

## Implemented
- Separate authenticated `/hplc-lab`; legacy `/hplc` remains demonstration-only.
- Checksum-verified CSV/TXT/XLSX reading, worksheet selection, explicit required-column mapping, numeric/duplicate validation, persisted successful or failed import reports.
- Unweighted linear fit with slope, intercept, r, R², residuals, back-calculated concentrations and percentage error.
- Explicit concentration units and optional operator-entered calibration/assay criteria. No implicit scientific acceptance criteria.
- Confirmed dosage-unit assay basis, formulation label claim, matching method/instrument checks, extrapolation flags, failed-calibration block.
- Append-only datasets/results with server-only insert access, creation audit attribution, source/checksum and engine/parameter/equation/input/output provenance.

## Verification evidence
- 31 automated tests: 12 foundation, 14 HPLC engine/mapping, 4 delimited reader, 1 routing.
- Golden linear fit: concentrations 1–5, areas 110–510; slope 100, intercept 10, r/R² 1, residuals 0.
- Golden assay: area 310, dilution 2, volume 100 mL, 2 units; concentration 3 mg/mL, preparation 6 mg/mL, 600 mg total, 300 mg/unit; 100% against 300 mg/unit label claim.
- Authenticated browser workflow: two CSV originals stored, mapped and validated, calibration and assay saved, result read back after reload, HPLC audit event visible, no page runtime errors.
- XLSX: two-sheet original stored; invalid-number sheet persisted as failed import; standards sheet persisted and calibrated.
- Mobile viewport 390 × 844: no document horizontal overflow.
- Database privilege query: authenticated INSERT false on both HPLC tables after explicit grant hardening. Audit creation records have non-null actor identifiers.

Test records are synthetic verification inputs, not measured laboratory results. The verification account and its records remain in the laboratory workspace for traceability.

## Not validated / deferred
This is implementation verification, not method validation or regulatory certification. Operator criteria are not approved method specifications. Three positive standards is an engine input constraint, not a claimed pharmacopeial rule. Weighted/quadratic regression, blank/zero standards, purity preparation workflows, instrument-specific export validation, date/reference-standard expiry checks, method/instrument lifecycle registries, replicates/statistics, calibrated-run selection safeguards, report generation, review/signature workflows and formal validation remain outstanding. AI remains disabled; no automatic batch release exists.