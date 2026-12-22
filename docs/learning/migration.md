# Offline evidence

synthetic snapshot → validation → review flags

## Interview explanation

I retained source evidence while checking candidate duplicates. Automatic merging could lose two legitimate payments.

Inspect `scripts/offline-review.ts` with `git log --oneline -- scripts/offline-review.ts` and review pending edits with `git diff -- scripts/offline-review.ts`.

## Practical questions

1. **Why string decimals?** They preserve supplied scale.
2. **When round?** Once after aggregating exact charges.
3. **What if a receiver is unknown?** Flag it and retain the original evidence.
4. **What about inactive customers?** Keep their history and outstanding balance.
5. **Why compare independent totals?** Overcharges can cancel undercharges across customers.
