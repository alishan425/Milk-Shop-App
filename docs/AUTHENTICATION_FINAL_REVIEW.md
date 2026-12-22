# Phase 4E · Authentication review

The owner reports successful development administrator login. This review neither signed in as that person nor queried their identity. The staff portal is a development preview. Firebase continues to serve the existing business app. See [frontend](STAFF_FRONTEND.md), [provisioning](ACCOUNT_PROVISIONING.md), [matrix](AUTHORIZATION_MATRIX.md) and [security](SECURITY_REVIEW.md).

## Current behavior and gaps

| Flow | Evidence in code | Remaining work |
|---|---|---|
| First administrator | bootstrap-admin.ts is operator-only. initial-admin.ts checks user, staff and bootstrap audit state in a serializable transaction. | Already completed by owner. Never repeat or use as account recovery. |
| Subsequent staff | staff.ts checks staff.manage, rechecks enabled admin in transaction, revokes prior open invitation and stores a digest of 32 random bytes for 30 minutes. | No working staff-management page, issuance API, delivery worker or manual revocation UI. Keep raw link outside API responses. |
| Acceptance | POST exact fields, normalized email and name, Better Auth password policy and hashing. Valid issuer, unused proof, conditional claim, linked user/account/staff and audit in one transaction. No role input or auto-login. | Prove delivery ownership before setting emailVerified in production. Confirm legacy UID mapping through an approved roster, never email alone. |
| Login | Better Auth email/password, public signup disabled, enabled Staff checked before issuing a database session. Login audit records success. | No supported public registration, social sign-in or MFA by design. Add sanitized failure monitoring and staff login-history view. |
| Session | expiresIn 3600, disableSessionRefresh, cookie cache off. Both server paths apply the earlier of expiry or creation plus one hour. Active role looked up on each protected operation. | Check TLS, production host, proxy and cookie behavior. Test application restarts and simultaneous deactivation in isolation. |
| Browser | Warning at 300 seconds, redirect at expiry, polling every 30 seconds plus focus/pageshow and BroadcastChannel. No token in browser storage. | Polling can lag revocation. Never allow an API to rely on the timer. Add dirty-form protection when business forms exist. |
| Logout and disabling | Sign-out clears current session. Revoke-sessions is authenticated. setStaffEnabled rejects self-targets, revokes sessions and audits state changes. | Add protected staff controls and revocation history. Test races and last-admin protection in any future role-change flow. |
| Recovery | 15-minute challenge, hashed verification identifier, reset revokes sessions. Delivery absent by default, request returns 503. | [Delivery plan](EMAIL_DELIVERY_PLAN.md), verified enabled recipient, superseded-link policy, audit and failure handling. |
| Authorization | Server computes dashboard links and 403 from permits. requirePermission re-reads principal and checks the [final role allowlist](AUTHORIZATION_MATRIX.md) before any optional resource check. Employees may view and print one statement and cannot edit customers or access attendance. | Dashboard tiles have no business operations. Legacy handlers do not use these controls. |
| Errors | Generic failures, host/origin checks, 429 responses and disabled submit states. | Distinguish service outage from invalid invitation internally. Do not treat every mail-provider failure as a successful delivery. |

A session created at 09:00 cannot authorize after 10:00. The browser warns at 09:55 even during active work. [Better Auth session options](https://better-auth.com/docs/concepts/session-management) match the installed implementation. The session hook now serializes rechecks with one queued follow-up and suppresses duplicate redirects. The two server consumers share deadline and activeStaff, but still construct responses separately. Move local SSR self-fetch to a shared server principal resolver before deployment. Keep database access outside React components.

## Test safety takes precedence over older instructions

| Script | Disposition |
|---|---|
| test-staff-auth.ts | In-process fake Prisma, generated fixture secret, ephemeral loopback HTTP. Permitted in isolation. |
| development-auth-target.ts | verifyTarget reads database metadata only. emptyAuth is a historical gate, never proof of test ownership. cleanFixtures now fails closed before any client is created. |
| test-auth-integration.ts | All variants guarded before preflight or fixture setup, including cleanup-probe, provisioning and frontend. |
| provisioning-cases.ts, staff-preview.ts | Independent guards before bootstrap, issuance, test server launch or password reset. |
| staff-browser.py | Private subprocess of the guarded harness. Never point it at a running shop server. It assumes localhost and requires private synthetic stdin. |
| test-database-integrity.ts | Writes inside rollback transactions still count as writes. Blocked before loading connection settings. |
| test-database-connection.ts | Connectivity diagnostic only, not needed here. |
| bootstrap-admin.ts, initial-admin.ts | Operator tools, never tests for the populated database. No execution. |

All current database factories accept only the owner's development endpoint. scripts/test-target-policy.ts therefore denies every database fixture run. There is no bypass flag. Before enabling any suite, provision an independently identified disposable database with no copied staff or business records, separate credentials and server port, and positive target checks on every connection including cleanup. Never authorize by email suffix or emptiness. The dormant cleaner uses generated addresses and synthetic names, which alone cannot prove row ownership. Replace this with an immutable per-run ID manifest for users, sessions, accounts, staff, verification, invitations and audit rows, verify exact parentage and counts inside a transaction and abort on disagreement. Never truncate or clear whole tables. Validate interrupted-run recovery on the disposable database only.

## Evidence for this phase

Node 24.24.0, Prisma 7.10.1, Better Auth 1.7.31. Both verified development endpoints passed read-only catalog checks for seven auth tables and one completed migration 20261221133059_initial_schema with matching checksum and no rollback. This does not prove absence of all schema drift. The 32 in-memory checks cover authentication, expiry, revocation, matrix and throttling. An isolated Chrome harness bundled the real hook with fake time and intercepted all requests on staff.invalid. It checked 301 seconds, 300 seconds, expiry and two-tab logout. No account session was supplied. Initial browser harness runs had a callback failure and aborted navigation. Corrected checks passed. Historical 4D live results are not new live tests.

The final policy update passed 55 isolated authentication checks and 17 direct server-side page checks using synthetic sessions. These replace earlier employee permission expectations. No business API was called.
