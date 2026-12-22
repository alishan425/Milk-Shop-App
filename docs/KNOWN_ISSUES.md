# Run 1 issue register

Source findings only unless runtime evidence is specified. No live data inspected.

| ID and priority | Observed vs expected, evidence and cause | Fix, regression and phase |
|---|---|---|
| K1 High rates | Reported price persistence loss. MilkPriceManagement.js posts to pages/api/milk-prices.js which adds a document. Effective day selection is suspect, cause unverified. | Price phase. Persist effective dates, reload across Karachi midnight and compare both shifts. |
| K2 High attendance | MilkTrackingSystem.jsx line 740 writes zero for absence then uses litres or 1 on return. Confirmed loss of earlier quantity. | Attendance phase. Restore scheduled or last entered quantity. Toggle 2.5 to absent and back. |
| K3 High customers | Duplicate rows reported. CustomerManagement.js sets customersArray and MilkTrackingSystem.jsx loads customer_for_bill separately. Possible source duplication or join expansion. | Customer phase. Trace IDs through both reads and test two shifts without collapsing housemates. |
| K4 Medium API | pages/api/customers/index.js and customers.js overlap in responsibility. Distinct paths, consumers may diverge. | API migration. Compare schemas and test callers before consolidating. |
| K5 High collections | pages/api/payment.js, payment/payment.js and billing/payment.js expose multiple paths. Expected one authoritative receipt. | Payment phase. Map consumers and test idempotent retries across paths. |
| K6 Medium navigation | Slow transitions reported. Dashboard links already use Next Link. useSession.ts listens for multiple browser events. Compilation and network delay can contribute. | Run 1 measurements in final report. Compare repeated visits and fresh session calls. |
| K7 High balances | payment.js computes paid totals from billingData and updates balance. Historical snapshots may disagree with ledger entries. | Reconciliation. Independently compare partial payments, current month and corrections per customer. |
| K8 High duplicates | payment.js allocates a new payment document per request. Retrying could duplicate a payment. No live duplicates confirmed. | Offline review then payment phase. Flag matching evidence, replay a request key and require one receipt. |

K5 and K8 also require matching the nested and flat mirror in billing/payment.js. See [API gaps](API_INVENTORY.md) for unresolved finalization, transaction deletion and customer method mismatches.
