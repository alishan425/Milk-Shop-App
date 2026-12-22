# Phase 4D · Staff portal

> Phase 5A supersedes all former fixture instructions below. Never run database-writing tests on development or restart bootstrap. See [testing safeguards](TESTING_SAFEGUARDS.md). The testing baseline is recorded. Require fresh [verification](TESTING_ENVIRONMENT.md) before every suite.

## Scope and manual preview

Use Node 24 and the existing [local setup](AUTHENTICATION_ARCHITECTURE.md). Start Next with `npm run dev -- -H 127.0.0.1` and open localhost on port 3000. The page requires development mode, the exact local host and no Vercel environment. The legacy login and business operations still use Firebase. Do not use real staff or customer information here.

| Local URL | What to check |
| --- | --- |
| http://localhost:3000/staff/login | Tab through email, password, visibility, recovery and sign in. Empty and malformed input must block submission. |
| http://localhost:3000/staff/forgot | Enter a synthetic address. With no delivery provider every address sees the same unavailable message. |
| http://localhost:3000/staff/invite | Missing link error. A valid private link appends a hash sign and the invitation secret. Enter the intended email, name and matching passwords. |
| http://localhost:3000/staff/reset | Missing link error. A valid private link appends a hash sign and the recovery secret. Successful reset requires a fresh login. |
| http://localhost:3000/staff/dashboard | Same URL for both roles. Compare navigation and action cards. Open twice, wait until minute 55 for the warning and sign out in one tab. Both should return to login. |
| http://localhost:3000/staff/dashboard/refunds.issue | Administrator sees a preview, employee receives HTTP 403, anonymous visitor returns to login. |

There are no permanent test credentials. Use the existing screenshots for private-link and signed-in previews. Never paste working links into tickets or logs. Reloading a stripped link requires reopening the original invitation or email.

## Phase 4E preview verification

With an isolated employee session, /staff/dashboard/reports.individual should render a single-statement preview. Direct visits to /staff/dashboard/customers.edit, /staff/dashboard/attendance.today, /staff/dashboard/payments.correct and /staff/dashboard/collections.view must return 403. An administrator can open these previews. Today's Collections has no data or sample statistics. Historical screenshots predate this change. Do not use the genuine account for automated tests.

## Request path and safeguards

- The Pages Router catch-all chooses a fixed screen. _app bypasses the legacy navbar and modal on this route. The scoped CSS module keeps the staff design independent. AuthForm owns field state and native validation. service.ts uses same-origin JSON requests with timeouts, no caching and no redirects. No application storage of passwords or tokens.
- The browser removes the fragment after hydration and keeps the secret in memory until submission. GET does not redeem anything. The server checks recipient, issuer, expiry and prior use in the existing [provisioning flow](ACCOUNT_PROVISIONING.md). Only the issuer supplies the role. Invalid links share an error. Password setup is followed by explicit login.
- Better Auth creates a fresh database session on login. The API drops rememberMe and redirect fields. Cookie Max-Age and session lifetime are 3,600 seconds. Refresh and cookie caching are disabled. Both staff lookup paths enforce the earlier of stored expiry and creation plus one hour. An old longer-lived cookie cannot authorize beyond that point.
- For Pages Router compatibility SSR forwards only the staff cookie to the fixed local session endpoint with redirects disabled. The API validates the session and rereads Staff. Missing or disabled staff cannot enter. Infrastructure failures block the preview. The browser gets the name, role, ID and deadline. No sensitive business query runs.
- The server uses [permits](AUTHORIZATION_MATRIX.md) to filter the links and reject direct navigation. The employee menu contains Add customer, Receive payment, Print receipt, Record sale and View or print customer statement. Both the menu and direct routes use the same server policy. Future business endpoints must independently call requirePermission before reading or writing data.
- useSession checks the clock each second, warns at five minutes remaining, and returns to login at expiry. The server remains authoritative if a tab sleeps or the device clock drifts. Recheck on focus, page restoration, cross-tab notifications and every 30 seconds. BroadcastChannel carries only a recheck signal. The preview has no editable business forms. Add dirty-form prompts before introducing them. Never autosave credentials.
- React escapes displayed text. No raw HTML injection, analytics, third-party assets or client role inputs. No-store, no-referrer and frame denial on preview pages. Exact POST Origin, local Host, JSON, fixed routes, no query parameters, HttpOnly SameSite=Lax cookies and generic failures reduce exposure. In-memory limits reset on process restart. Use local loopback only.

## Recovery and release gates

The optional RecoveryDelivery callback accepts a recipient and a fixed-origin private reset link. Only the test harness supplies a capture function. Without delivery the request endpoint returns 503 before account lookup. With delivery, Better Auth creates a 15-minute challenge using hashed verification identifiers. Known and unknown emails receive a generic response. A successful reset revokes sessions. There is no provider, real email, public registration, social login or MFA.

Before cutover, approve a transactional mail provider for invitations and recovery, verify the sender domain, redact links from telemetry, disable click tracking, queue delivery securely, handle failures privately and test deliverability and enumeration timing. Finish the enabled-account, audit and challenge invalidation requirements in the provisioning guide. Verify shared throttling by peer and account, proxy trust, HTTPS and Secure cookies, CSP, session races, monitoring and rollback. Replace the local-only SSR transport and host guards with a reviewed deployment design. Reconcile the 1–5 recreated identities against Firebase UID mappings before any separately approved cutover.

## Reproducible checks

Phase 4E supersedes the live testing instructions below. Only test-staff-auth.ts may run locally now. The integration commands are historical and blocked until a dedicated disposable database is implemented. Never use the shop development database. Run sequentially from the project root. The live harness refuses nonempty auth tables, checks both endpoint fingerprints and migration metadata, and scopes cleanup to generated synthetic addresses. It does not start Firebase pages.

```sh
node --conditions=react-server --import tsx scripts/test-staff-auth.ts
node --conditions=react-server --import tsx scripts/test-auth-integration.ts --cleanup-probe
node --conditions=react-server --import tsx scripts/test-auth-integration.ts --provisioning
node --conditions=react-server --import tsx scripts/test-auth-integration.ts
node --conditions=react-server --import tsx scripts/test-auth-integration.ts --frontend
```

The frontend harness copies only staff routes, supporting modules, generated Prisma client and local styles into an ignored .tools workspace with a minimal app wrapper. It passes synthetic values privately to Chrome, blocks outside browser requests and checks horizontal overflow at 1440, 820 and 375 pixels. Screenshots in .tools use empty fields and synthetic names. The warning uses a controlled browser clock. Server deadline tests use synthetic timestamps.

## Learning and interview practice

| Question | Answer |
| --- | --- |
| Why one dashboard? | The shop has one workflow. Permissions select which tasks each staff member sees. |
| Can hiding a refund button secure refunds? | No. An employee can type the URL. The server checks refunds.issue independently. |
| What is authentication? | Proving who signed in with an email and password. |
| What is authorization? | Deciding whether that person can perform an action such as changing milk prices. |
| What is absolute expiry? | A 9 am login ends by 10 am even if the cashier keeps working. |
| Why use a database session? | The shop can revoke access before the hour ends when a staff member leaves. |
| Why HttpOnly? | Page scripts cannot read the session cookie directly. The browser still sends it with requests. |
| Why use a link fragment? | The browser omits it from the initial HTTP request. Only explicit form submission sends the secret. |
| Why use generic recovery replies? | Someone trying different emails should not discover the staff list. |
| What does a synthetic test prove? | A disposable employee can be denied a refund without touching a customer balance. Real email delivery still needs separate testing. |

## Phase 4D verification record

Passing runs included 32 isolated checks, 7 cleanup probe checks, 39 provisioning checks, 78 integration checks and 17 frontend harness checks including the Chrome journey. Counts include repeated gates. The final live run restored the empty seven-table baseline. Earlier provisioning timeout, Next server marker failure and viewport assertion were resolved on retry or correction. TypeScript, scoped ESLint, Prisma validation and the isolated Next production build passed. No full Firebase application build, real delivery or production test. Screenshots use .tools/{login,forgot,reset,invite,admin,employee,warning}-{375,1440}.png.

## Run 1 staff and activity screens

Use the shared administrator dashboard to open /staff/dashboard/staff.manage and /staff/dashboard/audit.view. Employee navigation omits both. The existing local-only development gate remains. Invitations are saved without delivery. Reissue replaces an open or expired employee invitation and invalidates its former link. A revoked address needs a fresh invitation. Administrators and legacy UID invitations are outside this editor. Turning off an employee ends sessions permanently and retains their history.

GET /api/staff-office uses view people, invites or audit and a positive page number through 9999. Search by staff name or email, invitation address, or audit actor. The people view accepts status. Audit supports action and inclusive from and until dates for modern Karachi records. Results return ten items and a more flag. POST requires same-origin JSON for invite, reissue, revoke or status. A server request ID accompanies handler responses. One process allows twelve writes per actor per minute. No automatic mutation retries. Refresh after an ambiguous result.

Login, bootstrap, invite, reissue, revoke, redemption and activation are visible. Historical automatic replacements can lack a separate revocation event. Password resets, failed logins, logouts, views and email delivery have no dedicated events here. No deletion or raw snapshots. Current staff names can differ from historical names.
