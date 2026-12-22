# Test isolation

pin → preflight → fingerprint → fixtures → cleanup → verification

## Interview explanation

I tied generated fixtures to a run before insertion. Emptying a whole database could erase unrelated records.

Inspect `scripts/run-fingerprint.ts` with `git log --oneline -- scripts/run-fingerprint.ts` and review pending edits with `git diff -- scripts/run-fingerprint.ts`.

## Practical questions

1. **Why two endpoints?** Confirm pooling and direct access match.
2. **Why a lock?** Serialize cooperating suites.
3. **Why local fingerprints?** Reconnect investigations need ownership evidence.
4. **When should cleanup stop?** When any row cannot be attributed.
5. **Why independent readback?** A success message cannot prove both endpoints are empty.
