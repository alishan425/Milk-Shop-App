import type { StaffRole } from "../generated/prisma/enums"

const shared = [
  "customers.add", "customers.edit", "attendance.today", "payments.receive",
  "receipts.print", "sales.record", "reports.individual",
] as const

const adminOnly = [
  "customers.activation", "attendance.history", "prices.update", "refunds.issue",
  "reports.batch", "revenue.view", "staff.manage", "audit.view",
] as const

export type Permission = (typeof shared)[number] | (typeof adminOnly)[number]
export type Principal = { userId: string; role: StaffRole }

const employee = new Set<string>(shared)
const administrator = new Set<string>([...shared, ...adminOnly])

// Scope must be determined by the server from the requested fields or report target.
export function permits(role: unknown, action: string, scopeApproved = false): boolean {
  if (role === "ADMIN") return administrator.has(action)
  if (role !== "EMPLOYEE" || !employee.has(action)) return false
  if (action === "customers.edit" || action === "reports.individual") return scopeApproved === true
  return true
}
