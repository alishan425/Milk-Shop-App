# Audit history

change → audit row → scoped list

## Interview explanation

I stored activity with the change so a rollback cannot leave misleading success evidence. Raw snapshots are inappropriate for the browser.

Inspect `lib/auth/directory.ts` with `git log --oneline -- lib/auth/directory.ts` and review pending edits with `git diff -- lib/auth/directory.ts`.

## Practical questions

1. **Why order by ID too?** Tied timestamps need a deterministic order.
2. **Whose time zone?** The shop uses Asia/Karachi.
3. **Why exclusive end dates?** Include all fractions of the last second.
4. **What about missing actors?** Show unknown without fabricating an identity.
5. **Can admins erase events?** The office exposes no deletion operation.
