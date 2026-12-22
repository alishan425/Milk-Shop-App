import "./server-runtime"
import { getDatabase } from "../database/client"
import { getStaffAuth } from "./auth"
import type { Principal } from "./permissions"

export async function activeStaff(userId: string, db = getDatabase()): Promise<Principal | null> {
  const row = await db.staff.findUnique({
    where: { userId }, select: { role: true, enabled: true },
  })
  if (!row?.enabled || (row.role !== "EMPLOYEE" && row.role !== "ADMIN")) return null
  return { userId, role: row.role }
}

export function deadline(row: {createdAt: Date | string; expiresAt: Date | string}) {
  return Math.min(+new Date(row.expiresAt), +new Date(row.createdAt) + 3600000)
}

// Call with server request headers. Never trust a role from a cookie or request body.
export async function currentStaff(headers: Headers, auth = getStaffAuth(), db = getDatabase()) {
  const session = await auth.api.getSession({ headers, query: { disableCookieCache: true } })
  return session && deadline(session.session) > Date.now() ? activeStaff(session.user.id, db) : null
}
