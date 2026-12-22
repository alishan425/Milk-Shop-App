import "server-only"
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

// Call with server request headers. Never trust a role from a cookie or request body.
export async function currentStaff(headers: Headers, auth = getStaffAuth(), db = getDatabase()) {
  const session = await auth.api.getSession({ headers, query: { disableCookieCache: true } })
  return session ? activeStaff(session.user.id, db) : null
}
