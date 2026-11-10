# AI-Integrated Pharmaceutical Laboratory Platform

Phase 1 foundation uses TanStack Start, React and Lovable Cloud PostgreSQL/private storage. Python/FastAPI and Docker Compose deployment are not included in this hosted implementation.

## Phase 1 workflows

Sign in at `/auth`. New accounts receive a name profile but **no laboratory role**. A trusted operator must explicitly assign roles in `public.user_roles` through the Cloud database tools; do not derive roles from signup metadata. There is no automatic first-user administrator. Email confirmation remains on. Email is the login credential; names are display data, not usernames for sign-in.

Analysts/administrators can create projects, version-labeled formulations and batches, then store CSV/XLSX/TXT originals linked to a batch, instrument and method. Original bytes remain private and immutable through ordinary application access. The server re-downloads and verifies SHA-256 before recording metadata. Original metadata retains its ingestion status; separately versioned HPLC datasets record parsing outcomes. If registration fails after upload, the original remains retained and its path is displayed for recovery.

Viewers/reviewers/ML scientists can read records but cannot create analyst records. Unassigned accounts cannot read laboratory records. Administrators can view the latest 200 append-only creation audit events at `/lab-audit`. Role management UI, edit/review workflows, idle timeout, profile editing and report generation are not yet implemented. Privileged storage operators can still alter files outside app policies; this is not certified WORM storage.

The dashboard and legacy analytical/audit pages are explicitly demonstration-only. AI is disabled. No regulatory compliance, batch release or validated model claims are made.

## Database

Schema and policies live in `drizzle/migrations/`. Tables: profiles, user_roles, projects, formulations, batches, raw_files, audit_events, hplc_datasets, hplc_calculations. Names are in profiles; roles are protected separately. Business tables have authenticated grants and RLS. HPLC writes are server-only and datasets/calculations reject mutation. Creation audit entries are written transactionally by triggers with the named account identifier. Audit updates/deletes are rejected. No demo rows are seeded into live tables.

## Phase 2 HPLC

Open `/hplc-lab` after storing calibration and sample originals at `/imports`. Select the original, choose a worksheet for XLSX, map columns, and preserve the validation report. Invalid imports remain visible and cannot be calculated. Delimited inputs use UTF-8 CSV or TXT with a unique header row; parsing is bounded to 5 MB and 10,000 rows. Templates contain headers only, not fabricated experimental results.

The engine performs unweighted linear regression with an intercept, requiring three distinct positive concentration levels and positive finite responses. Select mg/mL or µg/mL explicitly. Standard concentrations must already be method-defined effective concentrations; no additional purity correction is applied. Optional R² and absolute back-calculated error criteria are operator-supplied, not inferred. Missing criteria yield `not_assessed`; failed calibration cannot be used for assay.

The confirmed assay basis is drug amount per dosage unit: injected concentration × dilution factor × preparation volume × concentration-unit conversion ÷ units prepared. Compare with the stored batch formulation label claim in mg/unit. Calibration and sample must share method and instrument identifiers. Out-of-range concentrations are flagged without clipping. Optional assay limits require a complete ordered pair; absent limits never produce an OOS/pass claim. Each injection is calculated separately; no automatic averaging or release occurs.

Immutable records retain source references, original checksum, mapping, parser/engine version, equation, input/output values, criteria, actor and UTC timestamp. Re-imports/recalculations create new versions. Weighted/quadratic models, instrument-specific templates, method/instrument registries, raw chromatogram processing, advanced metadata validation, report export and review remain later work.

## Verification

Run `bunx vitest run`. Golden cases include SHA-256 for `abc`, area = 100 × concentration + 10, and a preparation yielding 300 mg/unit. The live CSV upload → mapping → calibration → assay → reload → audit flow and XLSX worksheet/invalid-import flow have been exercised. See `docs/phase-two-verification.md`. Formal laboratory validation and method-specific acceptance approval remain required before production use.

## Build with Lovable

Open your project in the [Lovable editor](https://lovable.dev) and keep building.

- **Ship faster**: describe what you want to build and Lovable handles the code.
- **Stay in sync**: connect the project to GitHub and every change made in Lovable is committed straight to your repository.
- **Full ownership**: this code is yours. Push to your repository and your changes sync back into Lovable, ready for your next prompt.

## Development

Prefer working locally? You need Node.js and npm — [install with nvm](https://github.com/nvm-sh/nvm#installing-and-updating).

```sh
git clone <this-repository-url>
cd <repository-name>
npm i
npm run dev
```

## Built with

- TanStack Start
- TypeScript
- React
- Tailwind CSS
