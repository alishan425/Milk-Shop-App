// Local loopback only. The Prisma singleton is replaced in this isolated process.
import assert from "node:assert/strict"
import { randomBytes } from "node:crypto"
import { createServer, request } from "node:http"
import type { AddressInfo } from "node:net"
import type { NextApiRequest, NextApiResponse } from "next"
import { hashPassword } from "better-auth/crypto"
import { getAuthTables } from "better-auth/db"
import { getStaffAuth, localOrigin, basePath } from "../lib/auth/auth"
import { inviteStaff, setStaffEnabled } from "../lib/auth/staff"
import { currentStaff } from "../lib/auth/session"
import { permits } from "../lib/auth/permissions"
import { AccessDenied, requirePermission } from "../lib/auth/authorization"
import handler, { config } from "../pages/api/staff-auth/[...auth]"

let passed = 0
function check(condition: unknown, label: string) {
  if (!condition) throw new Error(label)
  console.log("PASS", ++passed, label)
}

async function run() {
  // This process uses only the in-memory adapter. No fallback if fixture setup fails.
  for (const key of ["TEST_DATABASE_URL","TEST_DIRECT_URL","DATABASE_URL","DIRECT_URL","BETTER_AUTH_SECRETS"]) {
    delete process.env[key]
  }
  process.env.BETTER_AUTH_URL = localOrigin
  process.env.BETTER_AUTH_SECRET = randomBytes(48).toString("hex")
  const password = randomBytes(24).toString("hex")
  const user = { id: "fixture", name: "Synthetic", email: "fixture@example.invalid",
    emailVerified: true, image: null, createdAt: new Date(), updatedAt: new Date() }
  const account = { id: "test", accountId: user.id, providerId: "credential",
    password: await hashPassword(password), userId: user.id, createdAt: new Date(), updatedAt: new Date() }
  let enabled = true
  let role = "EMPLOYEE"
  let session: Record<string, unknown> | null = null
  const clear = async () => { session = null; return { count: 1 } }
  const events: string[] = []
  let targetEnabled = true
  let revoked = false
  let digest = ""
  const db = {
    $transaction: async (change: (tx: unknown) => Promise<unknown>) => change(db),
    auditLog: { create: async ({data}: {data:{action:string}}) => { events.push(data.action) } },
    invitation: { updateMany: async () => ({}), create: async ({data}: {data:{tokenDigest:string}}) => {
      digest = data.tokenDigest
      return { id:"invitation" }
    } },
    staff: { findUnique: async () => ({ enabled, role }),
      findUniqueOrThrow: async () => ({ enabled: targetEnabled }),
      update: async ({data}: {data:{enabled:boolean}}) => { targetEnabled = data.enabled },
    },
    user: { findUnique: async () => null, findFirst: async () => ({ ...user, accounts: [account] }) },
    account: { findMany: async () => [account], findFirst: async () => account },
    session: {
      create: async ({data}: {data: Record<string, unknown>}) => (session = { ...data }),
      findFirst: async () => session && { ...session, user },
      findMany: async () => session ? [session] : [], deleteMany: async ({where}: {where:{userId?:string}}) => {
        if (where.userId === "target") { revoked = true; return { count:1 } }
        return clear()
      }, delete: clear,
    },
  }
  Object.assign(globalThis, { milkShopPrisma: db })
  const auth = getStaffAuth()
  const ctx = await auth.$context
  check(ctx.adapter.id === "prisma", "Better Auth and Prisma adapter initialized")
  check(Object.keys(getAuthTables(auth.options)).sort().join() === "account,session,user,verification", "four core models")
  check(auth.options.emailAndPassword.disableSignUp && !config.api.bodyParser, "registration off and raw Pages Router body")
  check(!await currentStaff(new Headers()), "missing session denied")
  const invalid = new Headers({ cookie: "milk-staff.session_token=invalid" })
  check(!await currentStaff(invalid), "unsigned session denied")
  await assert.rejects(requirePermission(invalid, "staff.manage"), (e: AccessDenied) => e.status === 401)
  check(true, "unauthenticated operation denied")
  const shared = ["customers.add","sales.record","reports.individual","payments.receive","receipts.print"] as const
  const restricted = ["customers.edit","attendance.today","products.manage","products.prices","sales.correct","payments.correct","collections.view","billing.finalize","customers.activation","attendance.history","prices.update","refunds.issue","reports.batch","revenue.view","staff.manage","audit.view"] as const
  check([...shared,...restricted].every(a => permits("ADMIN", a)), "administrator matrix")
  check(shared.every(a => permits("EMPLOYEE",a)) && restricted.every(a => !permits("EMPLOYEE",a)), "employee matrix")
  check(!permits("EMPLOYEE","customers.edit") && permits("EMPLOYEE","reports.individual"), "individual statements without customer editing")
  check(!permits("UNKNOWN","customers.add") && !permits("ADMIN","role.self"), "unknown action and role denied")

  const server = createServer((req,res) => {
    handler(req as NextApiRequest,res as NextApiResponse).catch(() => { res.statusCode = 500; res.end() })
  })
  await new Promise<void>((resolve,reject) => server.once("error",reject).listen(0,"127.0.0.1",resolve))
  const port = (server.address() as AddressInfo).port
  function send(path: string, cookie = "", origin = localOrigin, secret = password) {
    const method = path === "get-session" ? "GET" : "POST"
    const body = method === "GET" ? "" : JSON.stringify(path.startsWith("sign-") && path !== "sign-out"
      ? {email:user.email, password:secret, name:user.name} : {})
    return new Promise<{status:number; body:string; cookies:string[]}>((resolve,reject) => {
      const req = request({hostname:"127.0.0.1",port,method,path:basePath+"/"+path,
        headers: { host: new URL(localOrigin).host, origin, cookie, "content-type":"application/json","content-length":Buffer.byteLength(body) }},
        res => {
          let data = ""
          res.on("data", chunk => data += chunk)
          res.on("end", () => resolve({ status:res.statusCode!, body:data, cookies:res.headers["set-cookie"] ?? [] }))
        })
      req.on("error",reject)
      req.end(body)
    })
  }
  try {
    check((await send("sign-up/email")).status === 404, "HTTP signup unavailable")
    check((await send("sign-in/email","","https://example.invalid")).status === 403, "foreign origin denied")
    check((await send("get-session")).status === 401, "HTTP missing session")
    const bad = await send("sign-in/email","",localOrigin,randomBytes(24).toString("hex"))
    check(bad.status === 401, "incorrect password denied")
    enabled = false
    const disabled = await send("sign-in/email")
    check(disabled.status === 401 && bad.body === disabled.body && !session, "disabled sign-in denied with generic response")
    enabled = true
    const login = await send("sign-in/email")
    check(login.status === 200 && !!session && !login.body.includes("token"), "email sign-in without token in JSON")
    const cookie = login.cookies.map(v => v.split(";")[0]).join("; ")
    check(login.cookies.some(v=>/HttpOnly/i.test(v) && /SameSite=Lax/i.test(v)), "HttpOnly SameSite cookie")
    const headers = new Headers({cookie})
    check((await currentStaff(headers))?.role === "EMPLOYEE", "signed session resolves employee")
    await assert.rejects(requirePermission(headers,"refunds.issue"), (e: AccessDenied) => e.status===403)
    check(true,"employee refund rejected")
    for (const action of shared) {
      check((await requirePermission(headers,action)).userId === user.id, "employee allowed " + action)
    }
    for (const action of restricted) {
      await assert.rejects(requirePermission(headers,action,async()=>true),
        (e: AccessDenied) => e.status===403)
      check(true,"employee denied " + action)
    }
    await assert.rejects(requirePermission(headers,"reports.individual",async()=>false),
      (e: AccessDenied) => e.status===403)
    check(true,"resource checks can narrow statement access")
    const row = session as unknown as {createdAt:Date;expiresAt:Date}
    const original = {...row}
    const now = Date.now()
    row.createdAt = new Date(now-3500000)
    row.expiresAt = new Date(now+100000)
    const near = await send("get-session",cookie)
    check(near.status===200 && JSON.parse(near.body).expiresAt===now+100000 &&
      !near.cookies.length && +row.expiresAt===now+100000,"activity cannot renew near-expiry session")
    row.createdAt = new Date(now-3600001)
    check(!await currentStaff(headers) && (await send("get-session",cookie)).status===401,
      "one-hour hard cap even with longer legacy expiry")
    Object.assign(row,original)
    check(events.includes("staff.login"), "login audit without session content")
    await assert.rejects(inviteStaff(headers, "new@example.invalid", "ADMIN"), (e: AccessDenied) => e.status===403)
    check(!digest, "employee cannot invite administrators")
    role = "ADMIN"
    check((await requirePermission(headers,"attendance.today")).role==="ADMIN","administrator attendance allowed")
    check((await requirePermission(headers,"refunds.issue")).role === "ADMIN","fresh role read")
    const invitation = await inviteStaff(headers, "new@example.invalid", "EMPLOYEE")
    check(digest.length === 64 && digest !== invitation.token && events.includes("staff.invite"), "admin invitation stores digest")
    await assert.rejects(setStaffEnabled(headers, user.id, false), (e: AccessDenied) => e.status===403)
    check(true, "self deactivation denied")
    await setStaffEnabled(headers, "target", false)
    check(!targetEnabled && revoked && events.includes("staff.activation"), "deactivation revokes sessions and audits")
    await setStaffEnabled(headers, "target", true)
    check(targetEnabled, "admin reactivation")
    enabled = false
    check(!await currentStaff(headers) && (await send("get-session",cookie)).status === 401,"existing disabled session denied")
    enabled = true
    const logout = await send("sign-out",cookie)
    check(logout.status === 200 && !session && !await currentStaff(headers),"sign out revoked session")
    const again = await send("sign-in/email")
    const next = again.cookies.map(v=>v.split(";")[0]).join("; ")
    check(!!session && (await send("revoke-sessions",next)).status === 200 && !session,"revoke all sessions")
    await send("sign-in/email")
    check((await send("sign-in/email")).status === 429,"sign-in rate limit")
  } finally { server.close() }
}

run().catch(error => {
  console.error("Test stopped after",passed,"checks",error.name)
  process.exitCode = 1
})
