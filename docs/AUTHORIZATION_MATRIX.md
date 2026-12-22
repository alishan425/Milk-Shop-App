# Staff authorization · Phase 4A

The [owner decisions](BUSINESS_RULES.md) govern. [Permission checks](../lib/auth/permissions.ts) use explicit allowlists. [requirePermission](../lib/auth/authorization.ts) resolves the actor from verified request headers on the server and reads current Staff state. No session or disabled profile returns an AccessDenied error with status 401. An authenticated actor without permission gets 403. Fail closed on database errors. Never accept user IDs, roles, or approval flags from the browser as proof.

| Action | ADMIN | EMPLOYEE |
|---|---|---|
| customers.add | Yes | Yes |
| customers.edit | Yes | Approved fields only |
| customers.activation | Yes | No |
| attendance.today | Yes | Yes |
| attendance.history | Yes | No |
| prices.update | Yes | No |
| payments.receive | Yes | Yes |
| receipts.print | Yes | Yes |
| refunds.issue | Yes | No |
| sales.record | Yes | Yes |
| reports.individual | Yes | Approved target only |
| reports.batch | Yes | No |
| revenue.view | Yes | No |
| staff.manage | Yes | No |
| audit.view | Yes | No |
| Self role change or any unlisted operation | No | No |

## Using the helpers later

- A future refund endpoint calls `await requirePermission(headers, "refunds.issue")` before loading sensitive information. Validate the obligation under lock in the posting transaction too.
- For an individual report, pass a trusted server callback that verifies the requested customer against the actor's scope. Without one the employee is denied. Customer edits also need an explicit server field allowlist. Never pass arbitrary request fields through to Prisma.
- Derive today's date in Asia/Karachi and choose the historical permission for other dates. Reject future delivery dates. A role grant alone cannot verify the record date.
- Managers can issue an invitation with an approved role. There is no self-service role editor. Activation changes reject self-targets. Use serializable transactions, abort on conflicts and reauthorize before retry.

The existing Firebase APIs do not invoke these helpers yet. No new business endpoints were exposed. See [architecture and tests](AUTHENTICATION_ARCHITECTURE.md).

## Phase 4C provisioning

[Bootstrap](ACCOUNT_PROVISIONING.md) requires an authorized development operator at a local terminal. There is no HTTP bootstrap. Issuing an invitation requires staff.manage. Redeeming it requires the private token and matching recipient email. The recipient cannot choose a role. A disabled issuer cannot authorize redemption. No business API permissions changed.
