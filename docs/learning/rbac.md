# Permissions

session → enabled profile → permission → target

## Interview explanation

I used explicit grants and transaction checks. Hiding a menu alone cannot stop direct requests.

Inspect `lib/auth/permissions.ts` with `git log --oneline -- lib/auth/permissions.ts` and review pending edits with `git diff -- lib/auth/permissions.ts`.

## Practical questions

1. **Can employees mark attendance?** No. Both attendance permissions are admin-only.
2. **Can employees receive payments?** The role permits it. Collection implementation is deferred.
3. **Can an admin disable themselves here?** No. The API targets employees only.
4. **Can a client assign a role?** Strict validation rejects it.
5. **How can policy evolve?** Add a reviewed grant and update both positive and negative tests.
