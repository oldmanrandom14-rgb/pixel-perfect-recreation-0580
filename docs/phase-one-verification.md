# Phase 1 verification and limitations

## Scope
Account sign-in, name profiles, protected role rows, project/formulation/batch creation, private original-file storage, server-verification of SHA-256, transactional creation audit.

## Tests
Unit tests cover every role's creation rights, unassigned accounts, supported original-file extensions, empty file rejection, repeatable SHA-256 golden value, required project/formulation/batch links. Live access tests must additionally verify database enforcement rather than only UI controls.

## Data dictionary
- projects: name, description, draft status, creator, UTC timestamp.
- formulations: project foreign key, name, version, dosage form, positive label claim in mg, creator, timestamp. Composition builder not yet implemented.
- batches: formulation foreign key, unique batch number, manufacturing date, positive integer unit count, draft status, creator, timestamp.
- raw_files: original name, unique storage path, server-verified SHA-256, byte count, MIME type, category, batch, instrument/method identifiers, uploader, UTC timestamp, unparsed status. No browser insert/update/delete grants.
- audit_events: action, entity, UUID, actor, UTC timestamp, original creation payload; append-only. Edit reason/old value are reserved for later workflows.

## Validation boundary
This is not a production-validated pharmaceutical system. Independent validation, retention procedures, backup/recovery, account provisioning, review/signature controls and idle-session policy remain required. No sample-size/specification assumptions are used for live calculations because calculations are not connected yet. Immutable access policies do not prevent a privileged Cloud operator from altering storage.

## Remaining work
HPLC mapping/parsing/calculations; dissolution sampling protocols/metrics/f2 validity; PDF/Excel/CSV/JSON traceable reports; comparisons; review/approval; admin role management; instruments/methods/specifications catalogs; formal golden scientific datasets; optional ML registry/training; Docker Compose is not available for the hosted runtime.