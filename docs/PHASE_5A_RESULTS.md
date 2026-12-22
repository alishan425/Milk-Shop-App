# Phase 5A testing baseline and regressions

## Evidence

Only the pinned testing pair from .env.test.local was admitted. The pooled hostname matched the owner-confirmed endpoint and the direct host matched its normalized fingerprint. Both connections required certificate and hostname verification and returned PostgreSQL 18.7, milk_shop, public. Before baselining all 20 application tables and migration history were empty.

The migration SQL and Prisma model review covered 170 columns including 20 decimal columns, types, precision, scale, nullability, 21 defaults, the audit sequence, six enums and 63 indexes (20 primary, 20 additional unique, 23 secondary). The 24 foreign keys include composite references and referential actions. The 21 validated checks were reviewed separately, including attendance arithmetic and payment amounts. The unique obligation reference prevents a second payout and a composite reference ties the payout amount to its obligation. Application authorization remains necessary. No user triggers were present.

Prisma 7.10.1 used a separate testing configuration and the direct endpoint. After an empty diff and catalog review, migrate resolve --applied recorded 20261221133059_initial_schema once. Both endpoints returned exactly one completed record with the repository checksum and no failed or rolled-back entry. Prisma reported one migration and up-to-date status. The application schema digest before and after was 6fb5f5f54dfe37882140a5b7faf1601de5eb4e45a056be77f5ff449a03d8970d. No initial SQL replay, reset or schema edit.

## Regression record

See [safeguards](TESTING_SAFEGUARDS.md) for the test server and cleanup boundary. Results count named checks, including repeated preflight assertions within suites. A retry replaces the previous attempt in totals.

| Suite | Result |
|---|---|
| Target protection | 17 groups passed |
| Isolated staff authorization | 55 passed on rerun |
| PostgreSQL integrity | 46 passed including rollbacks |
| Controlled interruption | 3 passed |
| Provisioning | 35 passed including concurrency, expiry and consumption |
| Live authentication | 86 passed including absolute expiry, permissions, deactivation and revocation |
| Chrome frontend | 13 passed including multi-tab logout, role navigation, direct route denial, invitation, reset and automatic cleanup |

**Final results on 2026-12-22** — 255 named checks or groups passed across seven suites, zero failed, blocked or skipped on the completed runs. Counts include repeated gates and grouped browser assertions. TypeScript and scoped script lint passed.

## Recovery and final state

The owner-approved recovery compared the four creation timestamps, saved SHA-256 digest of identities and roles, shared UUID, synthetic email addresses and relationships on both endpoints. A serializable transaction locked the testing tables, checked dependencies and counts, removed four credential accounts, three staff profiles and four users, and verified emptiness and history before commit.

Earlier attempts encountered DNS and connection failures, Prisma P2028, rate-limit timing failures and interrupted cleanup. Two resumed runs needed separate scoped cleanup using the fingerprints printed before fixture creation, including verification of the new invitation recipient. Subsequent authentication and Chrome runs completed with automatic cleanup. The browser test in scripts/staff-browser.py waits for the normal sign-in window before the post-reset login. No application rate limit changed. Verifier heartbeats and batched fixture creation reduce exposure to connection failures. The underlying intermittent failures remain a reliability risk.

The final independent read-only check found all 20 application tables empty on both endpoints, one completed checksum-matching migration, the original digest above, no Prisma differences and up-to-date status. The testing API used port 3317 with an isolated Next child. Development, production and Firebase were outside this run. No real delivery or deployment was tested.

The recovery continuation updated scripts/staff-browser.py and this report. Existing Phase 5A edits were retained on migration/neon-postgresql. No staging, commit, push or deployment. Review credential containment and test reliability before approving a subsequent phase.

## Owner actions still pending

- Inventory Firebase Admin key consumers, including the two reported active keys. Replace the exposed key where needed, verify authorized consumers, disable and retire the old key and review access logs.
- Reset affected seed accounts and any reused password, revoke old sessions and verify invalidation. Removing a literal cannot invalidate a credential.
- Check Vercel environment scopes and old deployments for dependencies. Coordinate secret replacement, authorized redeployment and verification before retiring old access. See [credential rotation](CREDENTIAL_ROTATION.md).

## Learning and interview questions

A schema-only copy can contain the right tables while lacking the record of how they were created. Baselining adds that record after comparison. Each test must prove it is safe to start and that it has cleaned up.

1. **What does a baseline do?** It tells Prisma that an existing migration is already represented in the database.
2. **Why compare first?** Recording success on an incompatible schema hides drift.
3. **What is drift?** A difference between expected and actual database structure.
4. **Why inspect PostgreSQL catalogs?** They expose custom checks that a model comparison may miss.
5. **Why verify a checksum?** It links the history entry to the approved migration file.
6. **Why pin the host?** An environment file can accidentally point to a real database.
7. **Why use direct connections for session locks?** A pooler can assign different server sessions between transactions.
8. **Why use decimal columns?** They preserve exact fractional charges before rounding the final bill.
9. **Why enforce refund uniqueness in PostgreSQL?** Two concurrent requests could both pass an application-only check.
10. **Why restrict cleanup to known IDs?** An unexpected row may belong to someone else. Stop and investigate it.
