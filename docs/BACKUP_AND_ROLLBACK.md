# Phase 4E · Backup, cutover and rollback gates

These are future operations requiring approval. No export, import, cloud resource or credential change was performed.

## Recoverability before writes

1. Document the source project and every database, region, writer, background task, collection group, subcollection, external receipt store and identity dependency. Agree downtime, maximum tolerable loss, rollback owner and retention. Keep source access working with a safe identity.
2. Capture a complete managed Firestore backup/export plus a typed evidence archive, indexes, rules, configuration and applicable external files. Collect a separate allowlisted Firebase Auth identity roster with UID, email, disabled state and verified role evidence. Never export passwords or hashes for migration. A minimal roster cannot restore credentials. Keep Firebase Auth operational through rollback acceptance.
3. A [managed Firestore export](https://firebase.google.com/docs/firestore/manage-data/export-import) can include concurrent changes. Freeze all writers for a consistent cutoff or use an explicitly supported consistent snapshot. Record timezone, start/end, manifest, object sizes, counts, full paths, versions and integrity digests.
4. Restrict access and audit downloads. Keep encrypted, independently recoverable copies in separate failure domains, including an encrypted local volume outside Git, web roots and synced folders. Store encryption keys separately. Verify integrity after each transfer. Test key recovery with a second authorized operator.
5. Restore into a clean isolated Firebase environment under separate approval, with triggers, mail and outbound integrations disabled. Compare paths, subcollections, sample types, counts, receipt references and independent totals. Rehearse the [target import](DATA_MIGRATION_PLAN.md), then back up and restore that target independently. Record time and evidence. A failed restore blocks cutover.

## Final switch

- Announce maintenance and stop all API, client, scheduled and offline-sync writers. Confirm no pending commits. Capture a final consistent manifest, compare against rehearsal by path and digest, include creates, changes and deletions. Do not trust updatedAt alone. Review deletions as evidence, never automatically delete customers.
- Apply approved deltas idempotently. Repeat reconciliation, access tests, sample reports and receipt checks. Obtain operator and independent reviewer approval. Snapshot target and retain the prior deployable app, configuration and source. Switch one writer at a time. Validate reads, login, roles and balances before allowing writes.
- Roll back on unknown financial discrepancies, missing history, unauthorized access, identity lockout or unrecoverable errors. Before new writes, restore routing to the intact legacy deployment, verify access and reopen its writers only. After new writes, freeze both systems, preserve target snapshot and event journal, compare each changed payment and receipt, then replay approved differences once or repair forward. No blind restore, simultaneous writing or duplicate collection.
- Retire Firebase only after agreed observation period, independent financial sign-off, recoverable backups, successful staff setup, verified rollback decision and no remaining Firebase calls. Remove SDKs, legacy routes, scripts, environment references and grants in a separately approved release. Follow retention obligations and obtain explicit approval before deleting resources. Never retain an exposed key for rollback.
