# AI-Integrated Pharmaceutical Laboratory Platform

Phase 1 foundation uses TanStack Start, React and Lovable Cloud PostgreSQL/private storage. Python/FastAPI and Docker Compose deployment are not included in this hosted implementation.

## Phase 1 workflows

Sign in at `/auth`. New accounts receive a name profile but **no laboratory role**. A trusted operator must explicitly assign roles in `public.user_roles` through the Cloud database tools; do not derive roles from signup metadata. There is no automatic first-user administrator. Email confirmation remains on. Email is the login credential; names are display data, not usernames for sign-in.

Analysts/administrators can create projects, version-labeled formulations and batches, then store CSV/XLSX/TXT originals linked to a batch, instrument and method. Original bytes remain private and immutable through ordinary application access. The server re-downloads and verifies SHA-256 before recording metadata. Files remain `stored_unparsed`; column mapping and analytical parsing are Phase 2/3 work. If registration fails after upload, the original remains retained and its path is displayed for recovery.

Viewers/reviewers/ML scientists can read records but cannot create analyst records. Unassigned accounts cannot read laboratory records. Administrators can view the latest 200 append-only creation audit events at `/lab-audit`. Role management UI, edit/review workflows, idle timeout, profile editing and report generation are not yet implemented. Privileged storage operators can still alter files outside app policies; this is not certified WORM storage.

The dashboard and legacy analytical/audit pages are explicitly demonstration-only. AI is disabled. No regulatory compliance, batch release or validated model claims are made.

## Database

Schema and policies live in `drizzle/migrations/`. Tables: profiles, user_roles, projects, formulations, batches, raw_files, audit_events. Names are in profiles; roles are protected separately. Business tables have authenticated grants and RLS. Creation audit entries are written transactionally by triggers. Audit updates/deletes are rejected. No demo rows are seeded into live tables.

## Verification

Run `bunx vitest run src/test/lab-foundation.test.ts src/test/app-routing.test.tsx`. Golden SHA-256 test uses `abc`; calculation golden datasets are not implemented yet. End-to-end scientific verification and formal laboratory validation are still required before production use.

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
