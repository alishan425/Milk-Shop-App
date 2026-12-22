# Future performance phase · Page navigation

The owner reports slow clicks and transitions. No current timings or root cause are assumed. No performance changes were made in Phase 5A.

## Reproducible baseline

Use an isolated environment with deterministic synthetic accounts and realistic synthetic customer lists. Record commit, Node and Next versions, machine, CPU/network profile, browser, region, database wake state and row counts. Do not capture cookies, credentials, customer values or full link URLs in traces. Use separate workspaces for next dev and a local production build. Do not connect either to production.

Measure login → dashboard, dashboard → individual statement, payment preview → dashboard, back/forward and mobile menu. Repeat after each actual module is available. Record click, first visible feedback, route start, server response, content paint and ready-for-input with browser performance marks. Test direct hard loads and client navigation separately. Use five fresh starts and at least 30 warm navigations per route and device. Report cold samples separately, then warm median, p95, request count, bytes and errors.

| Question | Evidence | Candidate only if supported |
|---|---|---|
| Is first navigation compiling? | Next startup, first route compilation, cold TTFB and warmed TTFB | Isolate dev-only compilation from production latency. |
| Are requests repeated? | Browser waterfall plus server timings for SSR self-fetch, focus checks, polling and retries | Coalesce redundant reads without relaxing expiry or revocation. |
| Does PostgreSQL dominate? | Measure pool wait, connect/TLS, wake latency, round trips, query p50/p95 and rows | Investigate pooling, query shape and measured indexes on test data. |
| Is React slow? | Profiler commit count, expensive renders, long tasks and interaction latency | Reduce measured rerenders and expensive list work. |
| Is too much JavaScript loaded? | Production build time, per-route shared and page JS, compressed bytes, parse and hydration time | Split expensive report-only dependencies and review prefetch cost. |
| Do users see feedback? | Click-to-feedback, layout shift, keyboard focus and accidental double-clicks | Pending indicators, accessible skeletons and duplicate-submit prevention. |
| Is mobile worse? | Repeat on 375px and real mid-range hardware if available, CPU throttling and fixed mobile network | Address high-latency requests and main-thread contention first. |

## Acceptance

Before implementation agree budgets with the owner. Proposed goals include visible feedback within 100 ms and at least 20% lower warm p95 on the measured slowest route without any critical path regressing by over 5%. Compare the same route, dataset, device and configuration before and after. Report absolute milliseconds and percentage changes, request deltas, bundle deltas and error counts. Reject changes that weaken role checks, expose cached staff data, extend the one-hour session, lose form input or duplicate payments. Retain only gains reproducible across repeated runs.

## Run 1 measurements

Windows, Node 24.24.0, Next 15.5.9 isolated dev child, headless Chrome 1440px, synthetic staff only. No network throttling. Three visible profiles. scripts/staff-browser.py times click to matching heading in milliseconds. Each run starts a fresh Next child. The login and initial dashboard warm the shared catch-all before the first office visit.

| Observation | Before | After |
|---|---|---|
| Staff first visit | 1517 | 1590 |
| Staff repeat visits | 1429, 1505 | 1536, 1512 |
| Dashboard returns | 1441, 1957, 1402 | 1493, 1510, 1530 |
| Audit first visit | 1467 | 1461 |
| Session requests over five seconds after two synchronous focus events | 2 | 1 |

The focus change coalesces synchronous events in a microtask. No caching. Broadcast messages still queue another check when one is pending. A route status gives immediate feedback and the mobile menu closes on navigation. The improvement is one fewer redundant request in this probe. No consistent heading speedup was demonstrated.

Afterward session response start was 667 ms. Office response starts for three visits, search, invitations and audit were 1295, 1135, 1238, 1122, 908 and 1369 ms respectively. Data readiness follows the heading. Each list uses one Prisma findMany call after live session and staff lookup. Actual SQL count, database-only latency and React render counts were not instrumented. Compilation, cold database wake and full reload costs are outside the samples. The isolated production build reported 105 kB first-load JS for the staff route. Do not infer production percentiles or optimize business queries from this small sample.
