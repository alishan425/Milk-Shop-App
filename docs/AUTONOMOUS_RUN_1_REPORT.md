# Autonomous Run 1 · 22 December 2026

## Delivery

The local staff portal now supports employee management and read-only staff activity. No real account or customer changes. Public sign-up stays disabled. The development and production databases, Firebase and email providers were not accessed. No migration, baseline change, push or deployment. The existing generated next-env.d.ts edit is outside every checkpoint.

| Local checkpoint | Scope |
|---|---|
| c81f338 | Starting Phase 5A commit |
| 8e53eb9 | Component inventory, issue register and progress |
| b3a2023 | Offline email preparation |
| 5a7dcf1 | Synthetic migration checks |
| 442664f | Portal, office API, audit and testing safeguards |
| 8c13f17 | Focus requests, navigation feedback and timing probes |

The closing documentation commit follows these checkpoints. Find its hash with `git log -1 --oneline -- docs/AUTONOMOUS_RUN_1_REPORT.md`. All checkpoints are local on migration/neon-postgresql.

## Local routes and operation

- http://localhost:3000/staff/login
- http://localhost:3000/staff/dashboard
- http://localhost:3000/staff/dashboard/staff.manage
- http://localhost:3000/staff/dashboard/audit.view

These are ordinary local route references only. Chrome used the disposable server at http://localhost:3317 with identical paths and a separate Next child. The suite shuts them down. Never send fixtures to port 3000.

One shared dashboard uses existing navigation, session hooks, CSS and permissions. Office.tsx shares responsive lists, filtering, safe text rendering, pagination and a native confirmation dialog across staff and invitations. GET /api/staff-office reads people, pending or expired invitations and allowlisted activity. POST handles employee invitations, replacement, revocation and status. See [request and audit details](STAFF_FRONTEND.md).

The server reads fresh identity and role, rejects employee access, strictly checks queries and commands, and rechecks administrator authority in serializable writes. The portal excludes all administrator status changes. Invitation replacement requires the current open ID. No usable invitation link is exposed. A disabled employee loses sessions and retains history. Employee permissions remain customer creation, payment collection, receipt printing, individual statements and item sales. Attendance is administrator-only. These business actions remain previews.

Audit history filters by actor, action and inclusive modern Karachi date range. It displays safe references and event types. Raw event data, password material and tokens are excluded. Activity coverage does not include every security event. Audit dates use modern UTC+05 and are unsuitable for historical timezone reconstruction. Delivery is unavailable. The four branded templates and bounded test transport are previews only. See [Gmail options and limits](EMAIL_DELIVERY_PLAN.md).

## Execution evidence

| Current Run 1 suite | Passed checks or groups |
|---|---:|
| Testing target policy | 17 |
| In-memory authentication | 55 |
| Transactional integrity | 46 |
| Controlled interruption | 3 |
| Provisioning | 35 |
| Live authentication | 86 |
| Chrome frontend | 13 |
| Office API and cleanup | 31 |
| Offline office inputs | 18 |
| Total | 304 |

All seven original suites ran again. The total includes repeated setup gates across suites. The second 13-check Chrome run is excluded from the sum. No failed, blocked or skipped checks in those completed suites. Additional uncounted passes include template configuration, missing transport, duplicate attempts, timeout and failure handling, 12 mail layouts and synthetic evidence checks. These covered missing and invalid fields, relationships, scale, duplicate candidates, inactive history, partial cash and change, full refunds, uncertain staff attribution and six rounding cases. See [migration readiness](DATA_MIGRATION_PLAN.md).

The isolated harness persisted synthetic fingerprints before writes. Each suite used the pinned testing pair, coordinated runs and ownership-scoped cleanup or rollback. Final scripts/verify-testing.ts inspection confirmed both connections on PostgreSQL 18.7, 20 empty application tables, 170 columns, 40 unique indexes including primary keys, 24 foreign keys, 21 checks, six enums and one successful checksum-matching 20261221133059_initial_schema record. No genuine administrator was queried.

TypeScript, scoped ESLint, Prisma schema validation, whitespace checks and isolated Next production compilation passed. The build copied only the staff UI and its presentation dependencies. The live API was exercised via the installed Pages resolver, not a deployed bundle. The full Firebase application build and real inbox delivery were deliberately excluded. Chrome exercised search, keyboard submission and dialog cancellation, permissions, multi-tab logout, invitation redemption and reset. Mutations were tested via direct HTTP. No claim of exhaustive browser action combinations, live business reconciliation, adverse network simulation or distributed rate limiting.

## Measurements and screenshots

Two simultaneous focus events produced two session calls before and one after. First staff heading took 1517 ms before and 1590 ms after. No general navigation speedup demonstrated. See [timings and sampling limits](PERFORMANCE_PLAN.md). Larger workload benchmarks, full cold compilation comparisons and database profiling remain deferred.

Ignored local folder `.tools/run-1-preview/` contains 33 PNGs. Each basename below has suffix `-375.png`, `-820.png` and `-1440.png`.

| Basenames | Coverage |
|---|---|
| admin, employee | Dashboards |
| staff, search, dialog | Directory, filtered view and deactivation confirmation |
| invitations, audit | Invitation form and list, activity |
| mail-invite, mail-setup, mail-reset, mail-security | Offline email previews |

## File guide and owner handoff

- Portal files in components/staff are Dashboard.tsx, Office.tsx, staff.module.css and useSession.ts.
- Server files are pages/api/staff-office.ts and lib/auth/{staff,directory,mail-preview}.ts.
- Test and offline files in scripts are run-fingerprint.ts, staff-browser.py, test-auth-integration.ts, test-database-integrity.ts, test-fixtures.ts, test-office-policy.ts, test-mail-preview.ts, offline-review.ts and test-offline-review.ts.
- Documentation includes [progress](AUTONOMOUS_PROGRESS.md), [reuse](COMPONENT_REUSE_INVENTORY.md), [issues](KNOWN_ISSUES.md), this report, learning notes, ACCOUNT_PROVISIONING, API_INVENTORY, ARCHITECTURE_ROADMAP, DATA_MIGRATION_PLAN, EMAIL_DELIVERY_PLAN, PERFORMANCE_PLAN, STAFF_FRONTEND and TESTING_SAFEGUARDS.
- [Credential containment](CREDENTIAL_ROTATION.md) remains open. The owner must confirm Firebase key retirement, seed-password invalidation and Vercel dependencies. Decide whether to authorize Gmail credentials and durable delivery tracking separately. No business feature, archive import or Run 2 started.
- Before a manual push review `git status -sb`, `git log --oneline origin/migration/neon-postgresql..HEAD` and `git diff --stat c81f338..HEAD`. Keep generated and ignored files local. Only the owner should run `git push origin migration/neon-postgresql` after review. No force push.

## Learning index

- [api](learning/api.md)
- [architecture](learning/architecture.md)
- [audit](learning/audit.md)
- [email](learning/email.md)
- [migration](learning/migration.md)
- [performance](learning/performance.md)
- [rbac](learning/rbac.md)
- [reuse](learning/reuse.md)
- [staff](learning/staff.md)
- [testing](learning/testing.md)
