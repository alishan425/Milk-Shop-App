import type { StaffRole } from "../generated/prisma/enums"

const shared = [
  "customers.add", "payments.receive",
  "receipts.print", "sales.record", "reports.individual",
] as const

const adminOnly = [
  "customers.edit", "attendance.today", "products.manage", "products.prices",
  "sales.correct", "payments.correct", "collections.view", "billing.finalize",
  "customers.activation", "attendance.history", "prices.update", "refunds.issue",
  "reports.batch", "revenue.view", "staff.manage", "audit.view",
] as const

export type Permission = (typeof shared)[number] | (typeof adminOnly)[number]
export type Principal = { userId: string; role: StaffRole }

const employee = new Set<string>(shared)
const administrator = new Set<string>([...shared, ...adminOnly])

export function permits(role: unknown, action: string): boolean {
  if (role === "ADMIN") return administrator.has(action)
  return role === "EMPLOYEE" && employee.has(action)
}
