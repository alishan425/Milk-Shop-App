# Phase 4E · Transactional email decision

Recommend Resend for 1–5 staff if the shop controls DNS. No account, domain, provider, billing or delivery has been configured. Limits may change. Confirm again before onboarding.

| Provider | Free volume and constraints | Sender setup | Integration and operational fit |
|---|---|---|---|
| [Resend](https://resend.com/pricing) | 3,000/month, 100/day on free transactional tier. Plan for quota exhaustion. | Verify a dedicated sending subdomain through [DNS records](https://resend.com/docs/dashboard/domains/introduction). Use an approved From address on it. Test-only sender is insufficient for staff. | Low complexity with server HTTP API or Node SDK. One adapter can serve Next and Better Auth. More retry headroom for this roster. |
| [Postmark](https://postmarkapp.com/pricing) | Free Developer plan 100/month. Confirm account approval and live limits before depending on it. | Confirm each [sender signature or domain](https://postmarkapp.com/support/article/adding-sender-signatures). Prefer domain authentication. | Low to moderate setup with REST or Node. Transactional delivery reporting, smaller trial budget. Alternative if sender workflow fits. |

Neither provider's inbox placement, availability or support response was tested. Do not promise a free-tier SLA. Measure delivery time, bounces, deferrals and spam placement using authorized test mailboxes after approval. A sending domain may carry a separate cost. Stop at quota rather than auto-upgrade.

## Delivery contract

1. Verify ownership of the domain, DNS authentication including DKIM and SPF as instructed, DMARC alignment and monitored replies. Keep provider credentials server-only, least privilege and separate per environment.
2. Authorized admin chooses the recipient and role. After committed issuance send the 30-minute invitation only to that recipient. Reissue by revoking older pending invitations. Do not give an operator the raw token in a JSON response.
3. Forgot password starts a request. Return the same public response regardless of account status once delivery exists. Queue the 15-minute [Better Auth reset](https://better-auth.com/docs/authentication/email-password) only for eligible enabled staff. Send a separate password-changed notice after success with no secret. Revoke sessions, check disabled status again and invalidate other outstanding proofs.
4. Use fixed HTTPS origins, /staff/invite or /staff/reset plus a fragment carrying only the proof. No user-controlled callback URLs, GET consumption, tracking pixels, click rewriting or tokens in provider tags, analytics or logs. Ensure mail-scanner previews do not redeem links.
5. Protect any short-lived queue payload with encryption and expiry. Deduplicate by event ID. Retry transient errors with bounds before expiry. Suppress permanent bounces and superseded invitations. Verify webhook signatures and reject replays. Audit outcomes only. Test delay, expiry, revocation, unknown email, disabled recipient, duplicate delivery and recovery after failure.

## Run 1 · Gmail owner without a domain

Delivery remains disabled. scripts/test-mail-preview.ts writes dummy HTML and text to the ignored .tools/run-1-preview folder. lib/auth/mail-preview.ts accepts only disabled or preview mode, an in-process sink and a bounded timeout. Each operation is attempted once per instance. Unconfirmed means inspect before retrying. It cannot deliver a real link. Initial setup uses the invitation flow. First administrator bootstrap remains separate and must never run again on development.

For later approval compare Gmail API with OAuth consent against authenticated Gmail SMTP with OAuth using a dedicated sender. Check current account policy, sender authorization, quotas and recovery ownership first. Register the approved client, restrict scopes, keep refresh credentials in server secrets per environment, validate the trusted HTTPS origin and test only controlled mailboxes. Verify expiry, revocation and failures before release. Do not use the mailbox password. A custom domain and transactional provider remain optional future choices.

Use createStaffAuth's RecoveryDelivery callback for 15-minute reset links and server-only issuance for 30-minute setup links. Never use dummy transport for actual delivery. A production implementation needs durable unique operation IDs, status and retry tracking across instances, protected short-lived delivery material and bounce handling. Review schema changes separately. Never include a link in logs, screenshots or API responses.
