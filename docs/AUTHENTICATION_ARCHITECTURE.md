# Better Auth backend · Phases 4A–4D

Development only. Existing Firebase login, context and business endpoints stay in place. No real accounts, new tables or schema migrations. [Permissions](AUTHORIZATION_MATRIX.md) and [original database design](DATABASE_DESIGN.md).

## Compatibility

Pinned better-auth and @better-auth/prisma-adapter at 1.7.31. Installed with npm on Node 24.24.0, Next.js 15.5.9, TypeScript 5.9.3 and Prisma 7.10.1. Use the project-local runtime from [setup](DATABASE_SETUP.md). No second ORM. The adapter receives the existing lazy PrismaPg-backed client via getDatabase(). Its pooled development hostname, database name and TLS guard remain in force. Production is blocked. The auth singleton initializes on demand so missing development settings do not prevent loading legacy pages.

Compared getAuthTables from the installed version with [schema.prisma](../prisma/schema.prisma) and the [Phase 3E catalog review](DATABASE_INTEGRITY_TEST_RESULTS.md). Core IDs are strings supplied by Better Auth. Prisma model names map to lowercase tables and retain camelCase columns. All core models have required createdAt and updatedAt instants. Prisma supplies update timestamps. PostgreSQL TIMESTAMPTZ(3) records millisecond instants.

| Model | Required beyond ID and timestamps | Optional | Constraints |
|---|---|---|---|
| User | name, email, emailVerified | image | unique email |
| Session | token, expiresAt, userId | ipAddress, userAgent | unique token, indexed FK to User |
| Account | accountId, providerId, userId | password, scope, accessToken, refreshToken, idToken, accessTokenExpiresAt, refreshTokenExpiresAt | indexed user FK and unique provider/account pair |
| Verification | identifier, value, expiresAt | none | identifier index |

Credential accounts use the credential provider and user ID as accountId. The nullable password column holds a hash for those accounts. No provider sign-in endpoints are exposed. Both user FKs restrict deletion. Staff.userId is a one-to-one primary key and FK. Staff.enabled defaults to false. Invitation references an issuing Staff profile and optionally one recipient User. Both are shop models. No plugin or core schema mismatch was found. No generator wrote to the business schema.

See [Prisma adapter](https://better-auth.com/docs/adapters/prisma), [core fields](https://better-auth.com/docs/concepts/database), [Prisma PostgreSQL connector](https://www.prisma.io/docs/orm/v7/core-concepts/supported-databases/postgresql), [PostgreSQL time types](https://www.postgresql.org/docs/18/datatype-datetime.html), [Pages integration](https://better-auth.com/docs/integrations/next), [Next API routes](https://nextjs.org/docs/pages/building-your-application/routing/api-routes), [rate limiting](https://better-auth.com/docs/concepts/rate-limit).

## Local setup

Keep the existing database settings DATABASE_URL and DIRECT_URL. The app uses DATABASE_URL. CLI operations use DIRECT_URL. Never replace the existing environment files with the [template](../.env.example). Add only missing auth entries to the ignored .env.local on the development machine. Set BETTER_AUTH_URL to http://localhost:3000 with no trailing slash. This matches Next dev and the default server port. Use localhost consistently.

To generate a local BETTER_AUTH_SECRET without printing it, activate local Node 24 and run this PowerShell command on the development machine.

```powershell
node -e "process.stdout.write(require('node:crypto').randomBytes(48).toString('base64url'))" | Set-Clipboard
```

Paste into the BETTER_AUTH_SECRET entry locally, clear the clipboard and restart Next dev. Avoid clipboard sync or history. Never paste secrets into chat or add NEXT_PUBLIC_ prefixes. No secret is needed for the isolated suite.

## Request lifecycle

[Pages handler](../pages/api/staff-auth/%5B...auth%5D.ts) disables Next body parsing so Better Auth reads the request once. [HTTP wrapper](../lib/auth/handler.ts) uses toNodeHandler, a local host check, exact Origin for POST, no query strings, no-store responses and a narrow endpoint list. Use JSON and same-origin cookies. The response format is intentionally reduced. The staff preview consumes this contract.

| Method and suffix under /api/staff-auth | Behavior |
|---|---|
| POST /redeem-invitation | Validate the administrator-issued invitation and create a staff identity atomically. No automatic session. |
| POST /sign-in/email | Verify credentials, require enabled Staff, create a database session, audit login and return success with cookie |
| GET /get-session | Return staff userId, role, name and absolute deadline after fresh lookup, or 401 |
| POST /request-password-reset | Generic acknowledgment with delivery configured. Unavailable when unconfigured. |
| POST /reset-password | Verify the secret, change password and revoke sessions |
| POST /sign-out | End current session and clear cookie |
| POST /revoke-sessions | Invalidate sessions for the authenticated user |

Registration is disabled in Better Auth and excluded from the route list. No login bypass, default password, social login, 2FA, or configured email provider. Legacy /api/auth endpoints remain independent. The signing secret and raw session JSON stay server-side. Cookies are HttpOnly, SameSite=Lax, host-only, with a dedicated prefix. Secure is configured for production but the existing database guard and local host policy block production use. Phase 4D uses a 3,600-second absolute lifetime with refresh disabled and a server creation-time cap. See [staff frontend](STAFF_FRONTEND.md). No cookie session cache. The application rechecks Staff on each protected operation. Generic HTTP failures avoid revealing account status. Rate limits are per process, 100 requests per minute and five email sign-ins per minute per peer. The direct socket address replaces any submitted peer header.

[Server staff operations](../lib/auth/staff.ts) recheck an enabled administrator inside serializable transactions. Invitations replace pending invites for the address, expire in 30 minutes and store only a digest. The raw token is for a future trusted delivery service. State changes revoke sessions and audit the operation. Management stays server-only. See [Phase 4C provisioning](ACCOUNT_PROVISIONING.md) for the guarded operator CLI and single-use redemption route. Real accounts still require separate approval. Preserve verified Firebase UIDs, addresses and roles for the 1–5 accounts via Staff.firebaseUid. Use expiring single-use links and fresh passwords. Never transfer password material. Keep Firebase active until reconciliation and separate cutover approval.

## Testing and release gates

[Phase 4B integration results](AUTHENTICATION_INTEGRATION_TEST_RESULTS.md) cover the live development adapter, HTTP and Chrome checks. The isolated suite below remains database-free.

Run `node --conditions=react-server --import tsx scripts/test-staff-auth.ts` from the project root using local Node 24. The test process creates a random ephemeral secret and password, exercises the real Better Auth library, Prisma adapter and Pages function through loopback HTTP, and supplies in-memory Prisma delegates. No env file or database connection is required. The fixtures do not establish real database transactions or persistence.

Before release, verify full Next.js UI routing, restart behavior and deactivation races, mail delivery, password setup UI and recovery, failed-login monitoring, shared rate limits and trusted deployment proxy settings. Verify the production host, HTTPS and separate database policy under separate approval. Do not point this development configuration at production.

The final isolated run passed 30 checks, including HTTP signup rejection, unsigned and missing sessions, bad password and disabled staff responses, cookie flags, live role changes, invitations, audit events, revocation and rate limiting. An initial logout test lacked the Prisma findMany fixture. Adding that delegate allowed the real logout path to run. No live accounts were provisioned.

## Practical guide

| Concept | Milk shop example and reason |
|---|---|
| Authentication | A password proves which staff account is attempting to log in. |
| Authorization | A refund requires explicit permission even after login. |
| Authentication versus authorization | A valid employee can receive a payment and still get 403 for a refund. |
| Role-based access control | permits looks up named actions for ADMIN and EMPLOYEE. Adding a staff member reuses the policy. |
| Better Auth | The library handles password checks, cookie signing and session endpoints so the shop does not invent its own protocol. |
| Adapter | prismaAdapter translates auth storage operations to the existing Prisma client. |
| Password hashing | A one-way password verifier lets the server check a password without storing readable passwords. |
| Session | A Session row links a login to a User until expiry or revocation. |
| Cookie | A browser sends the signed session identifier with requests. Treat it as confidential. |
| HttpOnly | Browser JavaScript cannot read the session cookie. This does not prevent malicious scripts from issuing requests. |
| SameSite | Lax limits cross-site cookie delivery. POST requests also need the exact trusted origin. |
| Expiration | An expired session requires authentication again. Activity may refresh the expiry. |
| Revocation | Removing a session invalidates it before its expiry. Disabling a staff member removes their sessions. |
| Middleware | A shared request guard can reject an untrusted origin before an endpoint runs. No global Next middleware was added. |
| Server-side authorization | requirePermission reads the session and current role on the server even when a caller skips the user interface. |
| Least privilege | An employee can print a receipt without access to shop-wide revenue. Unknown actions fail closed. |
| Account provisioning | inviteStaff prepares an admin-approved account setup. The redemption service creates the invited account. |
| Session versus token | This session uses an opaque token backed by a database lookup. A self-contained signed token can be verified locally but needs a separate strategy for immediate revocation. |

## Ten interview questions

1. **Why use a separate API path?** It leaves the current Firebase login working during migration.
2. **Why disable body parsing?** The Node handler must read the original request stream.
3. **Why keep User and Staff separate?** The library owns identity and the shop owns employment status and privileges.
4. **Can a valid cookie authorize a refund?** Only after a fresh enabled administrator check.
5. **Why read Staff on every request?** A role or activation change must affect existing sessions.
6. **Why avoid public signup?** Staff access requires an authorized manager's decision.
7. **What protects the invite token?** A random token, stored digest, expiry and atomic single-use redemption.
8. **Why not rely on hidden buttons?** Direct HTTP callers can skip the interface.
9. **What does the isolated suite prove?** The handler and adapter logic work against controlled responses, with live SQL still to verify.
10. **Why replace in-memory limits before scaling?** Separate instances do not share request counts.
