# Delivery preparation

dummy template → bounded sink → status

## Interview explanation

I tested the content without sending mail. Gmail onboarding and durable delivery require separate decisions.

Inspect `lib/auth/mail-preview.ts` with `git log --oneline -- lib/auth/mail-preview.ts` and review pending edits with `git diff -- lib/auth/mail-preview.ts`.

## Practical questions

1. **Does preview mean sent?** No. It records local rendering.
2. **Why two formats?** Plain text works without HTML support.
3. **What happens on timeout?** Treat the result as unconfirmed.
4. **Why deduplicate?** Two clicks must not create two sends.
5. **Does it survive restart?** Only a future persistent operation store could do that.
