# Staff lifecycle

admin → invitation → redemption → staff profile

## Interview explanation

I preserved staff identities when access ends. Deleting users would undermine historical attribution.

Inspect `lib/auth/staff.ts` with `git log --oneline -- lib/auth/staff.ts` and review pending edits with `git diff -- lib/auth/staff.ts`.

## Practical questions

1. **Why digest tokens?** A database read should not disclose the usable link.
2. **What prevents stale reissue?** The open invitation ID must still match.
3. **Why expire invitations?** Limit time for unauthorized use.
4. **What happens at deactivation?** The transaction invalidates sessions.
5. **What happens on activation?** A fresh login is required.
