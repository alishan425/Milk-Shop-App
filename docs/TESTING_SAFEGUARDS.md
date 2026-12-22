# Phase 5A · Regression safeguards

This policy supersedes previous instructions to run fixtures against development. No write suite is cleared while [migration verification](TESTING_ENVIRONMENT.md) fails.

## Safety boundary

- scripts/test-connections.ts parses only the dedicated file, rejects missing values, unknown or development fingerprints, mixed endpoints, wrong database, role mismatch, extra options, nonstandard ports, weak TLS, PG overrides, production and Vercel. No production host needs to be contacted or enumerated. A different endpoint cannot satisfy the positive testing pin. A hostname is not proof of future branch content.
- scripts/test-schema.ts derives expected structures from the local migration text. It never executes that SQL. On both connections it uses read-only transactions and catalog queries, checks the migration checksum and verifies all application tables are empty with row security masking disabled. No record contents are returned. Unknown, occupied or incompatible means stop.
- scripts/test-target-policy.ts requires the pinned runtime and Git branch. Fixture suites use a dedicated direct connection with an advisory lock to serialize cooperating runs. The lock is not protection against unrelated applications, so reserve the testing branch exclusively. A process-local verified pair exists only during the guarded callback. Repeat the empty-state checks on both endpoints in finally. The standalone verifier takes no fixture lock and runs no callback.
- scripts/test-runtime.ts removes inherited development connections and generates an ephemeral auth secret. The parent installs an isolated pooled Prisma instance after approval checks. scripts/development-auth-target.ts remains a development bootstrap metadata guard only. Do not use it to seed tests. test-staff-auth.ts clears database settings and uses in-memory substitutes.
- The test API binds 127.0.0.1 on port 3317. A collision aborts before fixture creation. The isolated Next child binds a separate loopback port and receives no database settings. The parent serves the actual staff API and proxies preview GETs to that child. Browser requests stay on the test origin, with synthetic input on stdin. Do not launch staff-browser.py separately. Never reuse the shop server on port 3000.

## Fixture ownership and cleanup

Integrity checks use two transactions, prefixed IDs and rollback on both connections. Authentication tests register exact run-UUID addresses with the reserved example.invalid domain. Cleanup resolves only matching Synthetic identities and their related records, checks row ownership and counts, and deletes by specific IDs and relationships in a serializable transaction using a fresh direct client. Unknown records abort cleanup. Retrying after a lost response re-evaluates ownership. No table reset, blanket deletion or development fallback. No attempt to recover another process's rows.

An interruption such as power loss can bypass finally. Keep the branch closed on any nonempty result. Preserve sanitized evidence, investigate ownership and obtain separate recovery approval. Do not repeat bootstrap or run blanket cleanup. New schema versions require review of model coverage and verifier constants.

## Execution order after approval and successful verification

Run one process at a time using Node with --conditions=react-server --import tsx. Start with scripts/test-database-integrity.ts. Then use scripts/test-auth-integration.ts with --cleanup-probe, --provisioning, no argument, and --frontend in separate runs. The probe deliberately interrupts provisioning and checks restoration. Require successful preflight and postflight on both targets for each run. Stop on any failure. See [Phase 5A results](PHASE_5A_RESULTS.md).

## Run 1 extension

Before integration writes the harness persists a SHA-256 fingerprint of the generated prefix under .tools/run-1-preview/runs. Never commit this folder. Run the additional --office mode of scripts/test-auth-integration.ts separately with the same guard and Node flags. It uses local port 3317 and the real office handler. Run scripts/test-office-policy.ts offline for input checks. Browser screenshots use masked synthetic records. Stop on unknown ownership, preserve fingerprints and recheck the testing pair before any recovery.
