# Measuring navigation

click → SSR session check → heading → office request

## Interview explanation

I measured visible navigation separately from data readiness. Caching private session responses could hide revocation.

Inspect `scripts/staff-browser.py` with `git log --oneline -- scripts/staff-browser.py` and review pending edits with `git diff -- scripts/staff-browser.py`.

## Practical questions

1. **Why repeat visits?** First rendering includes warm-up work.
2. **Why inspect focus?** Refocusing can trigger session verification.
3. **What does heading time omit?** The subsequent directory load.
4. **Why disable prefetch?** Avoid unnecessary protected reads.
5. **Why avoid percentile claims?** Small development samples cannot establish service levels.
