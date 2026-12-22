import "server-only"
import { toNodeHandler } from "better-auth/node"
import { basePath, getStaffAuth, localOrigin } from "./auth"
import { activeStaff } from "./session"
import { getDatabase } from "../database/client"

function reply(status: number, data: object, source?: Response) {
  const headers = new Headers({ "Cache-Control": "no-store" })
  for (const cookie of source?.headers.getSetCookie() ?? []) headers.append("Set-Cookie", cookie)
  return Response.json(data, { status, headers })
}

// Keep registration, recovery, account updates and plugin routes unreachable.
export function staffHandler(auth = getStaffAuth(), db = getDatabase()) {
  return toNodeHandler(async (request) => {
    const url = new URL(request.url)
    const path = url.pathname
    const session = path === basePath + "/get-session" && request.method === "GET"
    const post = request.method === "POST" && ["sign-in/email", "sign-out", "revoke-sessions"]
      .some(endpoint => path === basePath + "/" + endpoint)
    if ((!session && !post) || url.search) return reply(404, { error: "Not found" })
    if (post && request.headers.get("origin") !== localOrigin) return reply(403, { error: "Forbidden" })
    const response = await auth.handler(request)
    if (!response.ok) {
      const status = response.status === 429 ? 429 : response.status >= 500 ? 503 : 401
      return reply(status, { error: "Authentication failed" })
    }
    // Never forward raw session or sign-in JSON, which can contain the bearer token.
    if (session) {
      const data = await response.json()
      const actor = data?.user?.id ? await activeStaff(data.user.id, db) : null
      return reply(actor ? 200 : 401, { staff: actor }, response)
    }
    return reply(200, { success: true }, response)
  })
}
