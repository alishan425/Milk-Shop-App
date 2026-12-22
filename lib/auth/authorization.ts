import "./server-runtime"
import { currentStaff } from "./session"
import { permits, type Permission, type Principal } from "./permissions"

export class AccessDenied extends Error {
  constructor(readonly status: 401 | 403) {
    super(status === 401 ? "Authentication required" : "Forbidden")
  }
}

export async function requirePermission(
  headers: Headers,
  action: Permission,
  checkScope?: (principal: Principal) => Promise<boolean>,
): Promise<Principal> {
  const actor = await currentStaff(headers)
  if (!actor) throw new AccessDenied(401)
  const scoped = actor.role === "EMPLOYEE" && (action === "customers.edit" || action === "reports.individual")
  if (!permits(actor.role, action, scoped && (await checkScope?.(actor)) === true)) throw new AccessDenied(403)
  return actor
}
