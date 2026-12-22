# Phase 4C · Secure staff provisioning

> Phase 5A supersedes all former fixture instructions below. Never run database-writing tests on development or restart bootstrap. See [testing safeguards](TESTING_SAFEGUARDS.md). The testing baseline is recorded. Require fresh [verification](TESTING_ENVIRONMENT.md) before every suite.

## Boundaries

The existing [role policy](AUTHORIZATION_MATRIX.md), Prisma schema, Pages Router, Better Auth 1.7.31, password settings and development connection guards remain in force. No public registration, new plugin, schema migration, mail service or Firebase integration. The authentication HTTP route still has a narrow allowlist. Credentials belong only in the POST body over a trusted connection. Never put an invitation token in a URL, analytics, support ticket or log.

## First administrator · future operator instructions

**Do not run this to test the system.** Use the synthetic suite below for testing. A real first administrator requires separate approval. This CLI supports only the currently guarded development environment. Do not point it at production.

1. The authorized operator needs exclusive access to the trusted development workstation and protected database settings. Confirm the verified recipient's identity and ownership of the email out of band. Ensure the user, staff and bootstrap history are empty. Never clear existing records to make the command work. Check that no integration suite is running.
2. Use a private interactive terminal with no recording, screen sharing or command tracing. Activate the [project-local Node runtime](DATABASE_SETUP.md). Verify the branch and reviewed code. The CLI accepts no positional arguments and refuses redirected input. Run only after approval.

```powershell
node --conditions=react-server --import tsx scripts/bootstrap-admin.ts
```

3. Confirm the displayed operation. Enter the name and verified address twice where prompted. The intended administrator enters a unique password and confirms it privately. All prompts suppress echo and history. No credentials go in the command or in Git. Use a password manager. If setup fails, inspect account state and the audit marker before considering a retry. Never remove the marker or use bootstrap for recovery.
4. Confirm one enabled administrator, one credential account and a staff.bootstrap audit entry. The person must sign in separately. Add later administrators only by authorized invitation. Access to the database and workstation is the bootstrap trust boundary. The typed confirmation prevents mistakes and is not proof of operator identity.

[CLI service](../scripts/initial-admin.ts) checks for any User, Staff or earlier bootstrap before writing. A serializable transaction and a stable unique AuditLog tuple protect two simultaneous attempts, including different email addresses. The winning transaction creates all records together. A disabled administrator still counts. No HTTP handler imports this service.

## Invitation lifecycle

1. A trusted server caller uses inviteStaff with authenticated headers. The service checks staff.manage and rechecks the administrator in the transaction. It normalizes email, validates role, revokes earlier pending links, stores the SHA-256 digest of 32 random bytes and records issuance. The raw token is returned once for controlled delivery. No delivery or new issuing route was added.
2. Deliver only to a verified recipient using a protected, private channel. The invitation lasts 30 minutes. Possession plus matching normalized email is the recipient proof. An email match alone cannot prove mailbox ownership. Marking emailVerified depends on secure delivery or operator verification. Do not use this flow for real people before the delivery and identity checks are approved.
3. POST /api/staff-auth/redeem-invitation on the trusted local origin. Use JSON with exactly token, email, name and password. Supply Content-Length between 1 and 4096 bytes. No query string, role, UID or user ID. The server allows five attempts per socket peer per minute per process, separate from login. Unknown or malformed setups get a generic 400, foreign origins 403, throttled attempts 429. On 201 require normal sign-in. No new session is issued at redemption.
4. [Provisioning](../lib/auth/provisioning.ts) uses the installed Better Auth password policy and configured password.hash, matching the credential provider and accountId convention in the installed sign-up code. Hashing happens before opening the transaction to limit lock time. Prisma writes the nested User, Account and enabled Staff in the same transaction as the invitation claim and audit. Using a second connection for a separate sign-up call could strand an identity after a failed claim. The password never enters the database as plaintext.
5. Verify token digest, email, status, expiration and active administrator issuer. The role and optional legacy UID come only from the persisted invitation. Recheck availability and time in a conditional update linked to the new recipient. Require one affected row. Concurrent losers, duplicate emails, UID conflicts, failed audits and failed updates roll back the whole transaction. Retain consumed rows and the original issuer and login audit history. A revoked or used invitation cannot be consumed again.
6. Preserve the existing management service for activation changes. Continue to verify Staff on each operation. No customer, attendance, payment or report endpoint is involved.

## Recovery release requirements · no messages sent

[Phase 4D](STAFF_FRONTEND.md) adds the forms, reset handler and isolated in-memory delivery tests. The following requirements remain release gates.

Use a generic acknowledgment whether or not an address exists. Rate-limit per trusted peer and normalized account, require an enabled linked profile, and deliver a single-use short-lived random recovery link only to the verified mailbox via an approved provider. Store only a digest with purpose, subject and expiry. Revoke older challenges on replacement. Never send passwords. Suppress request bodies and query strings in logs and analytics. Use TLS, a fixed trusted origin, a no-referrer landing page and an explicit POST for consumption. Inspect Better Auth recovery storage and transaction support before enabling its endpoints.

Validate the challenge again at consumption. Atomically consume it, set a new password through Better Auth, revoke all sessions and record a sanitized audit event. Preserve the role. Require a fresh login and notify the owner through a separately verified channel. Test concurrent reuse and failure recovery. Administrators require extra out-of-band ownership review for mailbox loss, ideally involving another verified administrator. If no administrator can recover, use a separately approved documented identity review. Never reopen bootstrap, use security questions or assign default passwords.

## Future Firebase exit · 1–5 accounts

After separate export approval, verify a minimal roster of UID, normalized email, role and activation with the owner. Resolve duplicates or uncertain identities manually. Link an already bootstrapped administrator only after explicit identity reconciliation. For new staff, an authorized server-only migration step may bind a verified UID to Invitation.legacyUid before delivery. Never accept it from the recipient. Redemption copies it to unique Staff.firebaseUid. Keep disabled legacy accounts disabled and withhold invitations until activation is approved. Each person chooses a fresh password. No password or hash transfer. Compare old UID to new user ID, roles, status and historic cashier links independently. Keep unresolved references for review. The roster import, message delivery, real accounts and frontend cutover are future work.

## Test procedure and evidence

Use the existing project-local Node 24.24.0 on the migration branch, with the approved authentication settings, verified Neon development connections and an empty authentication baseline. Never remove existing identities or audit history to make the tests run. Reserve localhost port 3000. Use the existing Playwright and Chrome installation for the final suite.

```powershell
node --conditions=react-server --import tsx scripts/test-staff-auth.ts
node --conditions=react-server --import tsx scripts/test-auth-integration.ts --cleanup-probe
node --conditions=react-server --import tsx scripts/test-auth-integration.ts --provisioning
node --conditions=react-server --import tsx scripts/test-auth-integration.ts
node node_modules/typescript/bin/tsc --noEmit --incremental false
```

The shared preflight checks .nvmrc, Git branch, configuration, guarded TLS endpoints, database, PostgreSQL 18.7, the finished initial migration and its checksum, and the seven authentication tables. The test server uses the real Next Pages resolver, Better Auth 1.7.31, Prisma 7.10.1 and development PostgreSQL. The provisioning suite invokes the actual CLI service using synthetic inputs. A separate negative CLI invocation checks noninteractive argument rejection. The interactive password prompt has not been used to create a real account.

### Final run summary

| Suite | Passed | Failed |
|---|---:|---:|
| Isolated authentication | 30 | 0 |
| Live Phase 4B authentication and Chrome regression | 78 | 0 |
| Live provisioning | 39 | 0 |
| Deliberate interruption and cleanup | 7 | 0 |
| Separate CLI noninteractive argument rejection | 1 | 0 |

155 passing checks across final runs, including repeated preflight checks. No skipped authentication scenarios. The 46 non-authentication database regression cases were excluded by scope. TypeScript no-emit compilation passed. Historical 4B S1 and S2 are covered in the 39. The final suites restored all seven authentication and audit tables to zero rows. No real staff, automatic public signup or external delivery.

### Provisioning suite

| IDs | Scenario | Expected and observed |
|---|---|---|
| 1–6 | Target, empty auth baseline, adapter | Both connections approved and schema ready |
| 7–12 | Race two different bootstrap addresses, retry, HTTP restrictions and login | One enabled ADMIN, repeat refused, no public setup or registration, login works |
| 13–18 | Foreign origin, role injection, wrong email, random token and weak password | All refused and invitation unused |
| 19–22 | Valid HTTP redemption | 201, no automatic session, EMPLOYEE from issuer, matching password verifier and recipient |
| 23 | Phase 4B S2 | Already consumed invitation rejected with 400 |
| 24–26 | Login and privilege checks | Employee can receive payments, cannot invite admin, duplicate email refused |
| 27 | Phase 4B S1 | Expired invitation rejected with 400 |
| 28–30 | Revoked token and simultaneous redemption | Revoked token refused, one successful claimant, one credential with assigned ADMIN role |
| 31–32 | Disable issuer | Outstanding invitation refused and old session invalid |
| 33–35 | Synthetic UID uniqueness failure | No orphan identity or consumed invitation. Retry with distinct synthetic mapping succeeded |
| 36–38 | Audit, throttling and logout | One bootstrap, three completed redemption events, HTTP 429 and revoked login |
| 39 | Cleanup | Empty seven-table authentication baseline restored |

### Failures encountered during development

- A missing import of localOrigin in the extracted verification helper stopped execution before writes. Restoring the shared origin import fixed compilation and preflight.
- One Phase 4B rerun lost its connection (P1017) during revocation. The old cleanup also failed. Read-only checks confirmed the four fixture identities, credential IDs, matching relationships and a unique synthetic run fingerprint. An exact-count guarded transaction removed only those fixtures and confirmed seven zero counts. No real data was present. Both suites now clean up with fresh guarded direct clients and bounded retries.
- An earlier preflight reported P2028 during the multi-query baseline transaction before writes. A single read-only snapshot now checks emptiness. Test fixture and cleanup transactions have explicit bounds. No application security settings were changed to pass tests.

The test harness uses fresh UUID-scoped example.invalid addresses, private runtime passwords and fixture-specific cleanup. The interruption probe raises a controlled exception after employee login and requires the baseline to be empty again. Successful and failed setups preserve the relevant audit evidence until scoped synthetic cleanup. Existing audit records must never be removed. A hard process kill or prolonged network outage can still require independently verified operator recovery. Never use bulk cleanup.

The prior 46-case business database suite was excluded because it creates customer, attendance and financial fixtures, even though it rolls them back. This phase permits only synthetic authentication writes. No production, Firebase, real mail, frontend cutover or real staff setup was tested.

## Learning guide

| Concept | Example from the shop |
|---|---|
| Bootstrap | One trusted local operator establishes the first administrator. Later hires use invitations. |
| Authorization | A correct employee password gives a session but does not permit inviting another administrator. |
| Bearer token | Possession of the random invitation is powerful. Deliver it only to the intended recipient. |
| Digest | The database holds a fingerprint of the random token. The person presents the original during setup. |
| Password hashing | Better Auth derives a salted verifier from a staff password. A fast invitation digest is inappropriate for human passwords. |
| Atomicity | If a Firebase UID already belongs to another staff record, the attempted User and Account disappear with the failed write. |
| Concurrency | Two tabs may submit one invitation. A conditional claim, uniqueness and serializable transactions allow only one committed winner. |
| Auditability | A later review can connect the issuer, invitation and recipient without reading a password or token. |
| Cleanup | Database tests commit records so HTTP can see them. A separate cleanup connection can remove just the run's fixtures if the test connection closes. |
| Recovery | Regaining access to an existing administrator must preserve their identity and financial links. Creating another first administrator is unsafe. |

## Ten interview questions

1. **Why use a CLI for the first administrator?** It keeps the initial trust decision away from browser requests.
2. **Why check an audit marker as well as counting users?** The marker records initial setup even if someone later changes account state.
3. **Can the recipient choose ADMIN?** No. Extra fields fail validation and the transaction reads the approved role from Invitation.
4. **Why store a digest?** An ordinary read of the invitation table should not hand out usable setup tokens.
5. **What closes a replay race?** A conditional unused-invitation update and the identity writes commit together under serializable isolation.
6. **Why hash the password before the transaction?** It shortens the time database locks are held.
7. **How was rollback demonstrated?** A duplicate synthetic UID rejected the nested write. The invitation remained unused and identity counts stayed unchanged.
8. **Why check the issuing administrator again?** A disabled issuer should not authorize a new account through an outstanding invitation.
9. **How is login tested after setup?** Submit the synthetic password to the actual email login endpoint and use the resulting session in requirePermission.
10. **Why use an independent cleanup connection?** A closed pooled connection can otherwise leave committed test users behind.

## Run 1 local office

See [staff screens](STAFF_FRONTEND.md). The new office route restricts invitation actions and activation changes to employees. It discards issuance secrets and reports delivery unavailable. Use no genuine addresses. The existing trusted helper remains separate for historical bootstrap and synthetic tests. No public signup or administrator editing is enabled.
