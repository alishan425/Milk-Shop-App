# Application boundaries

Office → Pages API → directory → Prisma

## Interview explanation

I separated request validation, identity checks and data access so a UI change cannot change authority. Direct browser database access would expose privileged operations.

Inspect `lib/auth/directory.ts` with `git log --oneline -- lib/auth/directory.ts` and review pending edits with `git diff -- lib/auth/directory.ts`.

## Practical questions

1. **Who validates?** The API parses the strict service contract.
2. **Who stores data?** Server-only Prisma code.
3. **Why small services?** They keep related rules together.
4. **Where are failures translated?** The handler maps expected errors to HTTP.
5. **Why keep Pages Router?** Existing screens and authentication already use it.
