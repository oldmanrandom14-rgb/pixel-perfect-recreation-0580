<!-- LOVABLE:BEGIN -->
> [!IMPORTANT]
> This project is connected to [Lovable](https://lovable.dev). Avoid rewriting
> published git history — force pushing, or rebasing/amending/squashing commits
> that are already pushed — as it rewrites history on Lovable's side and the
> user will likely lose their project history.
>
> Commits you push to the connected branch sync back to Lovable and show up in
> the editor, so keep the branch in a working state.
<!-- LOVABLE:END -->
- Mock lab data and calculations (regression, f2, prediction model) live in src/lib/lab-data.ts; pages import from there so numbers stay consistent.
- Live laboratory record pages use the `_authenticated` gate and authenticated `*.functions.ts` with RLS-scoped clients; demo analytical screens stay distinct to prevent mixing fixtures with measured data.
- Store originals in private `lab-originals` storage without overwrite/delete policies; register only after server-side checksum verification so stored bytes determine provenance.
- Raw-file metadata insertion is privileged only after an authenticated writer check, owner path check, RLS-visible batch and stored-byte verification; revoke browser INSERT to prevent bypassing checksums.
- Profiles hold names only and protected user_roles hold permissions; new accounts have no lab role until explicitly assigned to prevent public signup granting laboratory access.
- Live HPLC math is pure in hplc-engine.ts; only authenticated writer-checked server functions persist mapped datasets and results from checksum-verified originals, keeping scientific inputs independent of demo fixtures.
- HPLC datasets and calculations are append-only versions with server-only insertion, source references and creation audits; corrections create new records to preserve provenance.
- Exploratory analysis tools (UV–Vis, DSC/TGA, HPLC/dissolution reports) are plugins in src/lib/analyses/registry.ts rendered at /analyses/$moduleId; they compute in the browser and never write laboratory records. Why: keep exploratory work distinct from checksum-verified live records.
- AI connects to any OpenAI-compatible server (Ollama, LM Studio, Hugging Face router); off by default, hosted mode requires sign-in and AI_BASE_URL/AI_MODEL/AI_API_KEY secrets; answers pass grounding checks. Why: the model narrates verified evidence, never computes.

- Batch results are derived on read from stored assay calculations via dataset→original→batch (src/lib/batch-results.ts), never copied into a new table. Why: one source of truth keeps provenance intact.
