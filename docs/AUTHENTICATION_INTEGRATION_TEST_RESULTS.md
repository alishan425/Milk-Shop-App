# Phase 4B · Live staff authentication

> Phase 5A supersedes all former fixture instructions below. Never run database-writing tests on development or restart bootstrap. See [testing safeguards](TESTING_SAFEGUARDS.md). The testing baseline is recorded. Require fresh [verification](TESTING_ENVIRONMENT.md) before every suite.

> Historical results only. The [Phase 4E policy](AUTHORIZATION_MATRIX.md) supersedes L46, L47 and the former scope rules. Employee customer edits and all attendance are denied. Only single-customer statements are allowed. Do not run the live suite against the populated development database.

**Phase 4C update.** The historical S1 and S2 skips below were resolved by live [provisioning checks](ACCOUNT_PROVISIONING.md). Keep the Phase 4B counts as originally run.

Development only, 2026-12-22. Source 9085b5b on migration/neon-postgresql. See [architecture](AUTHENTICATION_ARCHITECTURE.md) and [permissions](AUTHORIZATION_MATRIX.md).

## Prerequisites and execution

Use project-local Node 24.24.0 per [setup](DATABASE_SETUP.md), Next 15.5.9 Pages Router, TypeScript 5.9.3, Better Auth and Prisma adapter 1.7.31, Prisma 7.10.1, and the isolated development PostgreSQL 18.7 database. Run only on the dedicated empty development auth dataset. The script refuses a nonempty identity, session, invitation, verification or audit baseline. Once staff exist, use an independently authorized isolated test environment. Never empty a populated database to rerun the tests.

Existing BETTER_AUTH_URL must match the local origin on port 3000. BETTER_AUTH_SECRET must be at least 32 characters and meet the installed entropy estimate of 120 bits. That heuristic cannot prove the secret was randomly generated. The suite uses Next's development environment loader, checks both DATABASE_URL and DIRECT_URL with the existing hostname and verify-full guard, and checks the database, public namespace, server version, migration checksum, successful history and seven expected tables read-only. It requires the existing Python Playwright installation and Chrome. No mail service or Firebase setup is used.

After activating the project runtime, run these from the root one at a time.

```powershell
node --conditions=react-server --import tsx scripts/test-staff-auth.ts
node --import tsx scripts/test-database-integrity.ts
node --conditions=react-server --import tsx scripts/test-auth-integration.ts
node node_modules/typescript/bin/tsc --noEmit --incremental false
```

The live suite binds exclusively to loopback port 3000 before creating records. Check that the port is free. An occupied port aborts the bind. Never stop an unrelated process. The server mounts only a blank local document and the actual staff API module through Next's installed Pages API resolver. The test uses the official Better Auth handler, real Prisma adapter and pooled development connection. A cookie-aware Node client and isolated Chrome context issue real requests. No full Next build, Firebase pages or existing business endpoints are involved. This deliberately uses an internal Next resolver API, so recheck the import on Next upgrades.

## Scope and safety

Four randomly identified example.invalid fixtures model an enabled admin, enabled employee, disabled employee and unlinked user. Each credential uses a fresh random password hashed by Better Auth. The suite verifies stored hashes, uses live authenticated sessions for permission checks and tests browser cookies through Playwright. It sends credentials privately through a pipe to the test process and prints only check labels. No real accounts, email delivery or hardcoded credentials.

The suite uses committed auth records because separate requests must see them. It owns the exact user IDs and invitation addresses generated per run. Cleanup uses a transaction in dependency order, restricted to those users, issuer and addresses and the three synthetic audit actions. Constraints stay enabled. No global deletion, migration or sequence reset. A failed cleanup must be investigated before retry. Sequence numbers can advance even after synthetic rows are gone. The separate database regression uses rollback-only business fixtures.

## Findings

- The first origin check passed the foreign origin as the cookie argument. The server correctly returned 401 for missing credentials. A standalone foreign-origin request returned 403. Moving the origin to the correct argument fixed the client without changing the backend. Earlier runs restored their empty baselines.
- Next's TypeScript declarations require NODE_ENV in a child process environment. Explicitly passed development with the browser's narrow OS-variable allowlist. No secret or database settings are forwarded through that environment.
- Static inspection found production Secure cookie configuration and a development-only database guard. No production connection or HTTPS browser test. A live request to get-session reads current Staff state. The browser test checks cookie storage, HttpOnly visibility, session persistence across reload and rejection after logout.

## Final results

154 checks passed, 0 failed and 2 skipped across the final runs. Static checks are separate. TypeScript no-emit compilation passed. Git comparison confirmed unchanged application and migration sources. All seven monitored tables (user, account, session, verification, Staff, Invitation and AuditLog) started and finished at zero. No retained synthetic audit rows. No real staff, Firebase or production access.

| Suite | Expected | Actual | Result |
|---|---|---|---|
| Isolated auth regression | 30 | 30 passed | Pass |
| Development database regression | 46 | 46 passed, rollback residue zero | Pass |
| New live suite including HTTP and Chrome | 78 | 78 passed | Pass |

## Test matrix

L1–11 cover configuration and persistence. L12–29 cover HTTP, sessions and Chrome. L30–62 use live sessions and server helpers. L63–71 cover invitations and account state. L72–78 cover negative HTTP requests and cleanup.

| ID | Description | Expected | Actual | Result |
|---|---|---|---|---|
| L1 | local configuration | Configuration valid | Configuration valid | Pass |
| L2 | allowlisted endpoint pair | Host fingerprints match | Host fingerprints match | Pass |
| L3 | direct read-only target | Read-only checks pass | Read-only checks pass | Pass |
| L4 | pooled read-only target | Read-only checks pass | Read-only checks pass | Pass |
| L5 | empty isolated auth baseline | All seven counts zero | All seven counts zero | Pass |
| L6 | Prisma adapter, origin and base path | Prisma and local path match | Prisma and local path match | Pass |
| L7 | active administrator | Enabled ADMIN | Enabled ADMIN | Pass |
| L8 | active employee | Enabled EMPLOYEE | Enabled EMPLOYEE | Pass |
| L9 | disabled and unlinked fixtures | Three linked profiles, one disabled | Three linked profiles, one disabled | Pass |
| L10 | four persisted password verifiers | Four hashes verify | Four hashes verify | Pass |
| L11 | duplicate credential account rejected | P2002 | P2002 | Pass |
| L12 | missing session | 401 | 401 | Pass |
| L13 | invalid cookie | 401 | 401 | Pass |
| L14 | signup blocked | 404 | 404 | Pass |
| L15 | untrusted origin | 403 | 403 | Pass |
| L16 | administrator HTTP login | 200 and cookie, no token in JSON | 200 and cookie, no token in JSON | Pass |
| L17 | HttpOnly Lax local cookie | HttpOnly, Lax, local HTTP | HttpOnly, Lax, local HTTP | Pass |
| L18 | employee HTTP login | 200 and cookie | 200 and cookie | Pass |
| L19 | session database persistence | Two sessions | Two sessions | Pass |
| L20 | session expiration scheduled | Future expiry within 8h + tolerance | Future expiry within 8h + tolerance | Pass |
| L21 | login audit | Two login events | Two login events | Pass |
| L22 | session across requests | Identity persists | Identity persists | Pass |
| L23 | Chrome sign-in, cookie flags, reload, logout and invalidation | 200 then 401 after logout, cookie hidden | 200 then 401 after logout, cookie hidden | Pass |
| L24 | two simultaneous admin sessions | Two distinct cookies and rows | Two distinct cookies and rows | Pass |
| L25 | HTTP logout | 200 | 200 | Pass |
| L26 | logout invalidates one session | Old 401, other 200 | Old 401, other 200 | Pass |
| L27 | second employee session | 200 | 200 | Pass |
| L28 | expired session denied | 401 | 401 | Pass |
| L29 | sixth sign-in throttled | 429 | 429 | Pass |
| L30 | admin allow customers.add | Admin identity | Admin identity | Pass |
| L31 | admin allow customers.edit | Admin identity | Admin identity | Pass |
| L32 | admin allow attendance.today | Admin identity | Admin identity | Pass |
| L33 | admin allow payments.receive | Admin identity | Admin identity | Pass |
| L34 | admin allow receipts.print | Admin identity | Admin identity | Pass |
| L35 | admin allow sales.record | Admin identity | Admin identity | Pass |
| L36 | admin allow reports.individual | Admin identity | Admin identity | Pass |
| L37 | admin allow customers.activation | Admin identity | Admin identity | Pass |
| L38 | admin allow attendance.history | Admin identity | Admin identity | Pass |
| L39 | admin allow prices.update | Admin identity | Admin identity | Pass |
| L40 | admin allow refunds.issue | Admin identity | Admin identity | Pass |
| L41 | admin allow reports.batch | Admin identity | Admin identity | Pass |
| L42 | admin allow revenue.view | Admin identity | Admin identity | Pass |
| L43 | admin allow staff.manage | Admin identity | Admin identity | Pass |
| L44 | admin allow audit.view | Admin identity | Admin identity | Pass |
| L45 | employee allow customers.add | Employee identity | Employee identity | Pass |
| L46 | employee allow customers.edit | Employee identity | Employee identity | Pass |
| L47 | employee allow attendance.today | Employee identity | Employee identity | Pass |
| L48 | employee allow payments.receive | Employee identity | Employee identity | Pass |
| L49 | employee allow receipts.print | Employee identity | Employee identity | Pass |
| L50 | employee allow sales.record | Employee identity | Employee identity | Pass |
| L51 | employee allow reports.individual | Employee identity | Employee identity | Pass |
| L52 | employee deny customers.activation | 403 | 403 | Pass |
| L53 | employee deny attendance.history | 403 | 403 | Pass |
| L54 | employee deny prices.update | 403 | 403 | Pass |
| L55 | employee deny refunds.issue | 403 | 403 | Pass |
| L56 | employee deny reports.batch | 403 | 403 | Pass |
| L57 | employee deny revenue.view | 403 | 403 | Pass |
| L58 | employee deny staff.manage | 403 | 403 | Pass |
| L59 | employee deny audit.view | 403 | 403 | Pass |
| L60 | employee deny role.self | 403 | 403 | Pass |
| L61 | no edit scope | 403 | 403 | Pass |
| L62 | no report scope | 403 | 403 | Pass |
| L63 | employee invitation forbidden | 403 | 403 | Pass |
| L64 | invalid role rejected | Invalid invitation | Invalid invitation | Pass |
| L65 | admin invitation digest, role and expiry | Digest and role match, expiry future | Digest and role match, expiry future | Pass |
| L66 | duplicate invalidates previous invitation | First revoked, one active | First revoked, one active | Pass |
| L67 | concurrent invitations leave one active | One active | One active | Pass |
| L68 | employee cannot deactivate | 403 | 403 | Pass |
| L69 | disabled staff loses all sessions | Zero sessions, 401, null principal | Zero sessions, 401, null principal | Pass |
| L70 | reactivation leaves old cookie invalid | Enabled, stale cookie 401 | Enabled, stale cookie 401 | Pass |
| L71 | admin revoke sessions | 200 then zero sessions and 401 | 200 then zero sessions and 401 | Pass |
| L72 | wrong password | 401 without cookie | 401 without cookie | Pass |
| L73 | unknown email generic response | 401 matching generic response | 401 matching generic response | Pass |
| L74 | missing credentials | 401 | 401 | Pass |
| L75 | disabled rejected | 401 matching generic response | 401 matching generic response | Pass |
| L76 | unlinked rejected | 401 matching generic response | 401 matching generic response | Pass |
| L77 | no sessions on rejection | Zero synthetic sessions | Zero synthetic sessions | Pass |
| L78 | clean baseline restored | All seven counts zero | All seven counts zero | Pass |
| S1 | Expired invitation redemption | Reject | No redemption implementation | Skipped |
| S2 | Previously consumed invitation redemption | Reject | No redemption implementation | Skipped |

## What this proves

Positive employee scope tests pass an explicit synthetic approval callback. Negative ones omit or deny it. No actual customer, financial, report or role-change endpoint was invoked. The self-role case is a deny-by-default check for an unlisted action. Expiry was tested by backdating a synthetic session. The configured lifetime was checked for a future expiration within the configured upper bound. The suite waits for the login limiter to reset naturally and does not disable security controls.

Invitation issuance stores a digest, role and future expiry. Reissuing revokes the previous invitation. Two concurrent calls must leave one active invitation. Serializable conflicts may reject a contender. There is no redemption function or endpoint in Phase 4A, so an expiry timestamp and consumedAt column alone do not prove expired or previously consumed links are rejected. These two checks remain blocked until redemption exists. Implement atomic single-use redemption, recheck issuer permissions, test concurrent consumption and recovery delivery before creating real accounts.

Still pending: full application routing and bundling, real login UI, cross-instance throttling, production HTTPS and proxy configuration, recovery, delivery, business API integration and independent permission scope policies. Keep Firebase unchanged pending separate approval.

## Practical guide

| Concept | Example |
|---|---|
| Unit testing | Check permits for an employee refund in isolation. The existing 30-check suite also exercises HTTP with simulated delegates. |
| Integration testing | Verify the password, adapter, session table and server handler work together against Neon. |
| End-to-end testing | Chrome exercises a browser-to-database login and logout path. A complete staff UI journey is still pending. |
| Regression testing | Rerun previous auth and database suites to catch regressions. |
| Session persistence | A cookie still resolves to the same database identity after another request. |
| Password hashing | Verify a one-way stored value without saving plaintext. |
| Cookie authentication | The browser supplies a signed identifier. HttpOnly prevents page scripts reading it. |
| Authentication middleware | A shared gate checks the request before a protected operation. No global middleware was installed. |
| Permission enforcement | requirePermission verifies the session, current staff role and required scope on the server. |
| Provisioning | An administrator invites a staff member for a specific role. Delivery and redemption are separate steps. |
| Session revocation | Removing database sessions makes previously valid cookies unusable. |
| Test isolation | A dedicated empty baseline and per-run IDs prevent overlap with existing accounts. |
| Synthetic data | Invented identities exercise real constraints without customer information. |
| Cleanup | Remove only owned rows in dependency order and compare all table counts with the baseline. |
| HTTP 401 and 403 | 401 means valid authentication is missing. 403 denies an operation or origin. Role helpers throw status-bearing errors rather than serving business HTTP responses. |

## Ten interview questions

1. **Why test the real adapter?** Mock delegates cannot prove the database accepts actual session writes.
2. **How do you check a password safely?** Verify the runtime password against its stored hash without logging either.
3. **Why check a cookie after logout?** A deleted browser cookie alone cannot prove server revocation.
4. **Why reject unlinked users?** A User identity alone grants no staff permissions.
5. **How did you simulate expiry?** Move only a fixture session's expiration into the past.
6. **Why check two admin sessions?** Signing out one session should preserve the other.
7. **Why test both scopes?** An employee report grant still requires an approved target.
8. **What did concurrent invitations prove?** One invitation remained active under this tested race.
9. **Why use committed fixtures?** Independent HTTP requests need to see the test data across database connections.
10. **Why wait through the rate window?** Otherwise a 429 could mask a credential rejection and give misleading results.
