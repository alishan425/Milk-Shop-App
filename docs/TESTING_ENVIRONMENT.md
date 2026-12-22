# Phase 5A · Isolated Neon testing

| Context | Connection source | Policy |
|---|---|---|
| Production | Separate deployment settings, outside this phase | No test credentials, no test execution. Existing production guards remain. |
| Development | Existing DATABASE_URL and DIRECT_URL with independent development host check | Genuine administrator. No fixtures, cleanup or repeated bootstrap. |
| Testing | Only TEST_DATABASE_URL and TEST_DIRECT_URL in .env.test.local | Owner-confirmed schema-only branch testing, separate host fingerprint and synthetic data only. |

## Local setup

1. In Neon Connect select the intended project, branch testing, database milk_shop and a testing-only role with the required rights. Confirm the branch is disposable and contains no copied application records. Do not use the development or production role password.
2. In the frontend root create or open the ignored .env.test.local file in a trusted local editor. Use exactly two assignments. Put the pooled value from Connect with pooling enabled in TEST_DATABASE_URL. Disable pooling and put the direct value in TEST_DIRECT_URL. Use the same branch, database and role. Retain URL encoding and TLS settings. Do not paste credentials into chat, terminals, source or logs.

```dotenv
TEST_DATABASE_URL="<pooled testing value>"
TEST_DIRECT_URL="<direct testing value>"
```

3. Use only sslmode=require or verify-full and optionally channel_binding=require. The guard forces verify-full. Do not add other parameters. Do not source this file into development or use it with the ordinary Prisma CLI. Check ignore with `git check-ignore .env.test.local`.
4. Confirm the hostname independently from the testing Connect panel. Only its direct hostname fingerprint is pinned in scripts/test-connections.ts. Host changes require re-verification and review of the pin. Never derive approval from the file being checked.
5. Use the project Node 24.24.0 runtime and the migration branch. The following checks require no database writes.

```powershell
node --import tsx scripts/test-target-policy.test.ts
node --conditions=react-server --import tsx scripts/test-staff-auth.ts
node --conditions=react-server --import tsx scripts/verify-testing.ts
```

## Verified testing baseline

Both connections initially showed 20 empty application tables and zero migration records. After catalog review and an empty Prisma diff, Prisma 7 migrate resolve --applied recorded 20261221133059_initial_schema through the dedicated testing direct configuration. Both endpoints showed one successful checksum-matching entry and unchanged application schema. Prisma reported up to date. Never repeat this one-time operation as routine setup. Reject missing, failed or unexpected history and investigate before testing. See [results](PHASE_5A_RESULTS.md).
