# HTTP contracts

request → permission → schema → response

## Interview explanation

I used two methods on one office resource with explicit operation names. A generic model editor would allow fields the administrator should never change.

Inspect `pages/api/staff-office.ts` with `git log --oneline -- pages/api/staff-office.ts` and review pending edits with `git diff -- pages/api/staff-office.ts`.

## Practical questions

1. **What does 409 mean?** The target changed or already exists.
2. **Why a request ID?** It links a safe failure to its request.
3. **Why no-store?** Private responses should not persist in shared caches.
4. **Why validate Origin?** Reject cross-site writes using a browser cookie.
5. **Why eleven rows?** The extra row tells us whether another ten-row page exists.
