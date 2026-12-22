# Component reuse

Dashboard → Office → native dialog

## Interview explanation

I kept one portal shell so both roles share session warnings. A second dashboard would duplicate logout and permission behavior.

Inspect `components/staff/Dashboard.tsx` with `git log --oneline -- components/staff/Dashboard.tsx` and review pending edits with `git diff -- components/staff/Dashboard.tsx`.

## Practical questions

1. **What stays shared?** The brand, session hook and navigation.
2. **What stays local?** Office filter state belongs to its screen.
3. **Why key the panel?** Changing user or screen clears previous rows.
4. **Why native dialog?** It supports Escape and focus containment.
5. **Why keep legacy forms?** The replacement ledger is not approved.
