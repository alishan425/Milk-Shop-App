import "./server-runtime"
import { toNodeHandler } from "better-auth/node"
import { basePath, getStaffAuth, localOrigin } from "./auth"
import { redeemInvitation } from "./provisioning"
import { activeStaff, deadline } from "./session"
import { getDatabase } from "../database/client"

function reply(status: number, data: object, source?: Response) {
  const headers = new Headers({ "Cache-Control": "no-store" })
  for (const cookie of source?.headers.getSetCookie() ?? []) headers.append("Set-Cookie", cookie)
  return Response.json(data, { status, headers })
}

// Separate from Better Auth's own limiter because this is a custom endpoint.
// The Pages handler overwrites the peer header from the local socket.
const attempts = new Map<string, { count: number; until: number }>()
async function redeem(request: Request) {
  const peer = request.headers.get("x-staff-peer") ?? "unknown"
  const now = Date.now()
  for (const [key, bucket] of attempts) if (bucket.until <= now) attempts.delete(key)
  const bucket = attempts.get(peer) ?? { count: 0, until: now + 60000 }
  attempts.set(peer, bucket)
  if (++bucket.count > 5) return reply(429, { error: "Try again later" })
  const length = Number(request.headers.get("content-length"))
  if (!Number.isInteger(length) || length < 1 || length > 4096 ||
      request.headers.get("content-type")?.split(";")[0].trim() !== "application/json") {
    return reply(400, { error: "Invalid setup request" })
  }
  try {
    await redeemInvitation(await request.json())
    return reply(201, { success: true })
  } catch {
    return reply(400, { error: "Account setup unavailable" })
  }
}

// Keep registration, account updates and plugin routes unreachable.
export function staffHandler(auth = getStaffAuth(), db = getDatabase()) {
  return toNodeHandler(async (request) => {
    const url = new URL(request.url)
    const path = url.pathname
    const session = path === basePath + "/get-session" && request.method === "GET"
    const post = request.method === "POST" && ["request-password-reset", "reset-password", "redeem-invitation", "sign-in/email", "sign-out", "revoke-sessions"]
      .some(endpoint => path === basePath + "/" + endpoint)
    if ((!session && !post) || url.search) return reply(404, { error: "Not found" })
    if (post && request.headers.get("origin") !== localOrigin) return reply(403, { error: "Forbidden" })
    if (path === basePath + "/redeem-invitation") return redeem(request)
    const forgot = path === basePath + "/request-password-reset"
    if (forgot && !auth.options.emailAndPassword.sendResetPassword) {
      return reply(503, { error: "Recovery delivery unavailable" })
    }
    if (forgot || path.endsWith("/reset-password") || path.endsWith("/sign-in/email")) {
      const size = Number(request.headers.get("content-length"))
      if (!size || size > 4096 || request.headers.get("content-type")?.split(";")[0] !== "application/json")
        return reply(401, { error: "Authentication failed" })
      const input = await request.json().catch(() => null)
      if (!input || typeof input !== "object") return reply(401, { error: "Authentication failed" })
      // Drop redirect targets, rememberMe overrides and unrelated fields.
      const body = forgot ? {email: input.email} : path.endsWith("/reset-password")
        ? {token: input.token, newPassword: input.newPassword}
        : {email: input.email, password: input.password}
      const headers = new Headers(request.headers)
      headers.delete("content-length")
      request = new Request(request.url, {headers, method: "POST", body: JSON.stringify(body)})
    }
    const response = await auth.handler(request)
    if (forgot && response.status !== 429) return reply(200, {success: true})
    if (!response.ok) {
      const status = response.status === 429 ? 429 : response.status >= 500 ? 503 : 401
      return reply(status, { error: "Authentication failed" })
    }
    // Never forward raw session or sign-in JSON, which can contain the bearer token.
    if (session) {
      const data = await response.json()
      const expiresAt = data?.session ? deadline(data.session) : 0
      const actor = expiresAt > Date.now() && data?.user?.id ? await activeStaff(data.user.id, db) : null
      return reply(actor ? 200 : 401, { staff: actor, name: actor ? data.user.name : null, expiresAt: actor ? expiresAt : null }, response)
    }
    return reply(200, { success: true }, response)
  })
}
