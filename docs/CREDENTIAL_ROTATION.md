# Phase 5A · Credential containment checklist

Status open. The owner reports two active Firebase service-account keys. One local filename appeared in Git history. No private key, historical JSON, cloud key status or usage log was inspected. A filename cannot identify the historical key ID. Treat both candidates as suspect until independent evidence identifies which material was exposed. If uncertain, replace both safely. Never attach secrets, URLs or credential files to tickets.

## Evidence and priority

- scripts/serviceAccountKey.json was added in d6a2995 and removed from tracking in 934518c. Its local copy is ignored. This does not invalidate previous copies. Avoid further use for seeding or diagnostics.
- The historical seed password must be treated as exposed. Determine affected Firebase identities through authorized records, change any credential still in use and address reuse outside the shop. Removing the literal does not rotate it. Do not reset the development Better Auth administrator.
- A testing database credential fragment was shared during setup. The owner reports a password rotation and replacement of both local testing entries. Review reuse, active sessions and access history. Independently confirm prior credentials are invalid using control-plane evidence. Do not attempt logins with old credentials.
- Firebase web configuration in lib/firebase.js is distinct from Admin credentials. Check API restrictions, rules, authentication settings and quotas. Never put a private key into a public web variable.

## Google Cloud IAM · authorized operator only

1. Verify the intended project ID against Firebase Project settings. Open IAM & Admin → Service Accounts → the relevant account → Keys. Record user-managed key IDs, creation dates, status, purpose and owner privately. Do not export private material to identify a key. Check other service accounts if ownership is unclear.
2. Review Cloud Logging and key usage metrics from before the historical commit through today. Filter by service account principal and key ID where available. Review IAM policy changes, unusual reads and writes, new credentials and billing. Absence of key-specific logs does not establish safety.
3. Inventory local operators, CI, scheduled jobs, functions, hosting, Vercel environments, integrations and old deployments. If no workload needs the key, disable it promptly. If abuse is suspected, prioritize containment over uninterrupted availability and follow incident response procedures.
4. For required workloads, prefer attached runtime identity or federation and least privilege. If a user-managed key is unavoidable and authorized, create a replacement under Keys → Add key → Create new key. Store the one-time download immediately in an approved secret store. Keep only the minimum required permissions. Never commit it or reuse an exposed key as rollback.
5. Switch each consumer to the replacement, verify a benign authorized operation and confirm replacement identity in logs. Preserve a known-good deployment using the replacement. Disable the old key under its key menu, monitor errors and unexpected usage, then delete after validation and separate approval. Repeat for the second suspect key. Review existing issued sessions and tokens separately. Avoid prolonged overlap.
6. Retain sanitized evidence of old key retirement, replacement deployment, operator, time and incident findings. Remove stale downloads, remote copies and obsolete access according to retention policy. History cleanup requires its own decision and cannot replace rotation.

## Firebase verification

1. In Firebase Console → Project settings → Service accounts, confirm the linked Google project and principal. Do not generate an extra private key here if IAM already supplied the approved replacement.
2. Review Authentication → Users for identities affected by the old seed process. Use approved password resets and review sessions, custom claims and role documents. Do not copy the old password. Check Firestore rules, API key restrictions and applicable App Check coverage independently.
3. Four legacy scripts initialize Admin from a local JSON file. They do not currently consume ADC. Retire unused tools. For an essential authorized operator, replace the protected local file only after verifying project and key ownership, restrict its ACL and verify Git ignore. Test with a controlled identity and no real customer changes. Never run the seed script as a health check.
4. Validate expected web login, authorization and error rates in an authorized environment. Changing an Admin key should not require changing public web configuration.

## Vercel verification

1. Open the relevant project → Settings → Environment Variables. Inspect names and scope only across Production, Preview, Development, branch overrides, integrations and shared team variables. Check ADC paths, Firebase Admin JSON, project ID, client email, private key and custom secret names. Check build commands, CI uploads, function bundles and logs. Repository source cannot establish what is configured remotely.
2. If there is no Admin consumer, do not add a key. If a consumer exists, update only its server-side secret through a separately approved change. Never expose it through NEXT_PUBLIC_, next.config env or client bundles. Verify a controlled preview first, then redeploy each affected scope, verify health and remove access to obsolete deployments. Changes do not retrofit old deployments.
3. Keep TEST_DATABASE_URL and TEST_DIRECT_URL local. The approved test branch must never be a deployment target.

See [Google key creation and deletion](https://cloud.google.com/iam/docs/keys-create-delete), [key disabling](https://cloud.google.com/iam/docs/keys-disable-enable), [Firebase Admin setup](https://firebase.google.com/docs/admin/setup), [Vercel environment management](https://vercel.com/docs/environment-variables/managing-environment-variables) and [Neon security](https://neon.com/docs/security/security-overview).
