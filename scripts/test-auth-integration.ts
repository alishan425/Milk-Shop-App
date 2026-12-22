import { persistRun } from "./run-fingerprint"
import "./test-runtime"
import { reportFailure, verifiedRun } from "./test-target-policy"
import { runPreview } from "./staff-preview"
// Verified testing branch only. No fixture data or exception bodies may be printed.
import { cleanFixtures, emptyAuth, fixtureEmail as email, runId, installTestDatabase } from "./test-fixtures"
import { runProvisioningTests } from "./provisioning-cases"
import { spawn } from "node:child_process"
import { randomBytes, createHash } from "node:crypto"
import { createServer, request } from "node:http"
import { apiResolver } from "next/dist/server/api-utils/node/api-resolver"
import { hashPassword, verifyPassword } from "better-auth/crypto"
import { basePath, getStaffAuth, localOrigin } from "../lib/auth/auth"
import { currentStaff } from "../lib/auth/session"
import { requirePermission, AccessDenied } from "../lib/auth/authorization"
import type { Permission } from "../lib/auth/permissions"
import { inviteStaff, setStaffEnabled } from "../lib/auth/staff"
import * as office from "../pages/api/staff-office"
import * as route from "../pages/api/staff-auth/[...auth]"

const prefix = "test-" + runId
const users = ["admin","employee","disabled","unlinked"].map(name => ({
  id: prefix + "-" + name, email: email(name), password: randomBytes(32).toString("hex"),
}))
const [admin, employee, disabled, unlinked] = users
const ids = users.map(u => u.id)
const userId = { in: ids }

let stage = "configuration"
let passed = 0
function check(name: string, ok: unknown) {
  if (!ok) throw new Error("Failed check: " + name)
  console.log("PASS", ++passed, name)
}
function safeError(e: unknown) {
  const code = (e as { code?: string })?.code
  return code && /^(P\d{4}|[A-Z_]{3,24}|\d{5})$/.test(code) ? code : "check"
}
// Run only the real Pages API module through the installed Next.js resolver.
let previewPort: number | undefined
const server = createServer((req,res) => {
  if (req.headers.host !== new URL(localOrigin).host) { res.writeHead(403).end(); return }
  if (req.url === "/") { res.writeHead(200,{"content-type":"text/html"}).end("<title>Test</title>"); return }
  const officeUrl=new URL(req.url??"/",localOrigin)
  if(officeUrl.pathname==="/api/staff-office"){
    apiResolver(req,res,Object.fromEntries(officeUrl.searchParams),office,{dev:true,previewModeId:"",previewModeEncryptionKey:"",previewModeSigningKey:""},
      true,true,"/api/staff-office").catch(()=>{if(!res.headersSent)res.statusCode=500;res.end()})
    return
  }
  if (!req.url?.startsWith(basePath+"/")) {
    if (!previewPort || req.method!=="GET") { res.writeHead(404).end(); return }
    const proxy=request({hostname:"127.0.0.1",port:previewPort,headers:req.headers,path:req.url},upstream=>{
      res.writeHead(upstream.statusCode??502,upstream.headers)
      upstream.pipe(res)
    })
    proxy.on("error",()=>{if(!res.headersSent)res.writeHead(502);res.end()})
    proxy.end()
    return
  }
  const auth = req.url.slice(basePath.length+1).split("/")
  apiResolver(req,res,{auth},route,{dev:true,previewModeId:"",previewModeEncryptionKey:"",previewModeSigningKey:""},
    true,true,"/api/staff-auth/[...auth]").catch(() => { if (!res.headersSent) res.statusCode=500; res.end() })
})
function http(path: string, body?: object, cookie="", origin=localOrigin) {
  const payload = body ? JSON.stringify(body) : ""
  return new Promise<{status:number; body:string; cookie:string; flags:string[]}>((resolve,reject) => {
    const req = request({hostname:"127.0.0.1",port:3317,path:basePath+"/"+path,method:body?"POST":"GET",
      headers:{host:new URL(localOrigin).host,origin,cookie,"content-type":"application/json","content-length":Buffer.byteLength(payload)}},
      res => {
        let data=""
        res.on("data",chunk=>data+=chunk)
        res.on("end",()=>{
          const flags=res.headers["set-cookie"]??[]
          resolve({status:res.statusCode!,body:data,flags,cookie:flags.map(c=>c.split(";")[0]).join("; ")})
        })
      })
    req.on("error",reject)
    req.end(payload)
  })
}
const headers = (cookie:string) => new Headers({cookie})
const login = (u: typeof admin) => http("sign-in/email",{email:u.email,password:u.password})
async function denied(work:Promise<unknown>) {
  try { await work; return false } catch(e) {
    if (e instanceof AccessDenied && e.status===403) return true
    throw e
  }
}

// Use the installed Python Playwright and local Chrome. Credentials travel only on stdin.
async function browser() {
  const script = `
import json,sys
from playwright.sync_api import sync_playwright
data=json.load(sys.stdin)
with sync_playwright() as p:
    b=p.chromium.launch(channel="chrome",headless=True,args=["--host-resolver-rules=MAP localhost 127.0.0.1","--disable-background-networking","--no-proxy-server"])
    try:
        page=b.new_page()
        page.route("**/*",lambda r:r.continue_() if r.request.url.startswith("http://localhost:3317/") else r.abort())
        page.goto("http://localhost:3317/")
        def call(path,body=None):
            return page.evaluate("""async ([path,body])=>{
              const r=await fetch('/api/staff-auth/'+path,body?{method:'POST',headers:{'Content-Type':'application/json'},body:JSON.stringify(body)}:{})
              return [r.status,(await r.json()).staff?.role || null]
            }""",[path,body])
        assert call('sign-in/email',data)[0]==200
        assert any(c["httpOnly"] and c["sameSite"]=="Lax" and not c["secure"] for c in page.context.cookies() if c["name"].endswith("session_token"))
        assert "session_token" not in page.evaluate("document.cookie")
        page.reload()
        assert call("get-session")==[200,"EMPLOYEE"]
        assert call("sign-out",{})[0]==200 and call("get-session")[0]==401
    finally:
        b.close()
`
  const env = Object.fromEntries(Object.entries(process.env).filter(([k]) =>
    /^(PATH|PATHEXT|SYSTEMROOT|WINDIR|TEMP|TMP|USERPROFILE|LOCALAPPDATA|APPDATA|PROGRAMFILES.*|PROGRAMDATA|COMSPEC|SYSTEMDRIVE)$/i.test(k)))
  const child=spawn("python",["-c",script],{windowsHide:true,env:{...env,NODE_ENV:"development"},stdio:["pipe","ignore","ignore"],timeout:60000})
  child.stdin.on("error",()=>{})
  child.stdin.end(JSON.stringify({email:employee.email,password:employee.password}))
  const ok = await new Promise<boolean>(resolve=>{
    child.once("error",()=>resolve(false))
    child.once("close",code=>resolve(code===0))
  })
  check("Chrome sign-in, cookie flags, reload, logout and invalidation",ok)
}

async function run() {
  persistRun(prefix)
  const db = installTestDatabase()
  let created = false
  try {
    stage = "preflight"
    check("empty isolated auth baseline",await emptyAuth(db))
    const auth = getStaffAuth()
    const ctx = await auth.$context
    check("Prisma adapter, origin and base path",ctx.adapter.id==="prisma" &&
      new URL(ctx.baseURL).origin===localOrigin && new URL(ctx.baseURL).pathname===basePath)
    stage = "bind"
    await new Promise<void>((resolve,reject)=>server.once("error",reject).listen(3317,"127.0.0.1",resolve))
    if (process.argv[2] === "--cleanup-probe") {
      stage = "cleanup probe"
      const interrupted = new Error("Controlled test interruption")
      let caught = false
      try {
        await runProvisioningTests(http, (label, ok) => {
          if (!ok) throw new Error("Probe setup failed")
          if (label === "employee login and session") throw interrupted
        })
      } catch (error) {
        if (error !== interrupted) throw error
        caught = true
      }
      check("interrupted test restored all seven tables", caught && await emptyAuth(db))
      return
    }
    if (process.argv[2] === "--provisioning") {
      stage = "provisioning"
      await runProvisioningTests(http, check)
      return
    }
    stage = "fixtures"
    const hashes = await Promise.all(users.map(u=>hashPassword(u.password)))
    // Retain a non-secret ownership fingerprint if a disconnect outlasts cleanup.
    console.log("Synthetic run SHA-256",createHash("sha256").update(prefix).digest("hex"))
    created=true
    // Batch fixture inserts to limit network round trips inside the transaction.
    await db.$transaction(async tx=>{
      await tx.user.createMany({data:users.map(u=>({
        id:u.id,name:"Synthetic",email:u.email,emailVerified:true
      }))})
      await tx.account.createMany({data:users.map((u,i)=>({
        id:u.id+"-credential",userId:u.id,accountId:u.id,providerId:"credential",password:hashes[i]
      }))})
      await tx.staff.createMany({data:users.filter(u=>u!==unlinked).map(u=>({
        userId:u.id,role:u===admin?"ADMIN" as const:"EMPLOYEE" as const,enabled:u!==disabled
      }))})
    }, {timeout:30000,maxWait:15000})
    const roles=await db.staff.findMany({where:{userId}})
    check("active administrator",roles.some(r=>r.userId===admin.id && r.role==="ADMIN" && r.enabled))
    check("active employee",roles.some(r=>r.userId===employee.id && r.role==="EMPLOYEE" && r.enabled))
    check("disabled and unlinked fixtures",roles.length===3 && roles.some(r=>r.userId===disabled.id && !r.enabled))
    const accounts=await db.account.findMany({where:{userId}})
    check("four persisted password verifiers",accounts.length===4 && (await Promise.all(users.map(async u=>{
      const hash=accounts.find(a=>a.userId===u.id)?.password
      return hash && hash!==u.password && await verifyPassword({hash,password:u.password})
    }))).every(Boolean))
    const duplicate=await db.account.create({data:{id:prefix+"-dup",userId:admin.id,accountId:admin.id,providerId:"credential"}})
      .then(()=>false,e=>safeError(e)==="P2002")
    check("duplicate credential account rejected",duplicate)

    if (process.argv[2]==="--frontend") {
      stage="frontend"
      const adminLogin=await login(admin)
      check("inviting administrator",adminLogin.status===200)
      await runPreview(users,headers(adminLogin.cookie),email,check,port=>{previewPort=port})
      return
    }
    if(process.argv[2]==="--office"){
      stage="office"
      const ac=(await login(admin)).cookie, ec=(await login(employee)).cookie
      const call=async (cookie:string,path:string,body?:object,method=body?"POST":"GET",origin=localOrigin)=>{
        const r=await fetch("http://localhost:3317/api/staff-office"+path,{method,
          headers:{cookie,origin,"content-type":"application/json"},body:JSON.stringify(body)})
        const text=await r.text()
        if(/tokenDigest|password|firebaseUid|session_token|stack/i.test(text) || !r.headers.get("x-request-id")) throw Error("unsafe")
        return {status:r.status,...JSON.parse(text)}
      }
      const all="?view=people"
      check("anonymous",(await call("",all)).status===401)
      check("method",(await call(ac,all,undefined,"DELETE")).status===405)
      check("origin",(await call(ac,"",{},"POST","https://example.invalid")).status===403)
      check("employee directory",(await call(ec,all)).status===403)
      check("employee audit",(await call(ec,"?view=audit")).status===403)
      check("employee write",(await call(ec,"",{op:"invite",email:email("office")})).status===403)
      check("status and search",(await call(ac,all+"&status=inactive&search=disabled")).items.length===1)
      check("pagination",(await call(ac,all+"&page=2")).items.length===0)
      check("bad page",(await call(ac,all+"&page=0")).status===400)
      check("bad range",(await call(ac,"?view=audit&from=2026-02-30")).status===400)
      const toggle=(id:string,enabled:boolean)=>call(ac,"",{op:"status",id,enabled})
      check("only admin protected",(await toggle(admin.id,false)).status===403)
      check("disable",(await toggle(employee.id,false)).status===200)
      check("reactivate",(await toggle(employee.id,true)).status===200)
      check("old sessions gone",(await http("get-session",undefined,ec)).status===401)
      const invite={op:"invite",email:email("office")}
      check("no role injection",(await call(ac,"",{...invite,role:"ADMIN"})).status===400)
      check("invite",(await call(ac,"",invite)).status===201)
      check("duplicate",(await call(ac,"",invite)).status===409)
      const pending=async()=> (await call(ac,"?view=invites")).items[0]
      const first=await pending()
      check("pending",first.state==="Pending")
      const replace={op:"reissue",id:first.id}
      check("reissue",(await call(ac,"",replace)).status===200)
      check("stale reissue",(await call(ac,"",replace)).status===409)
      check("revoke",(await call(ac,"",{op:"revoke",id:(await pending()).id})).status===200)
      check("revoked hidden",!await pending())
      check("audit filter",(await call(ac,"?view=audit&action=staff.revoke&search=admin")).items.length===1)
      return
    }
    stage="HTTP"
    check("missing session",(await http("get-session")).status===401)
    check("invalid cookie",(await http("get-session",undefined,"milk-staff.session_token=invalid")).status===401)
    check("signup blocked",(await http("sign-up/email",{email:email("signup"),password:admin.password,name:"Synthetic"})).status===404)
    const originResult = await http("sign-in/email",{},"","https://example.invalid")
    check("untrusted origin",originResult.status===403)
    const a=await login(admin)
    check("administrator HTTP login",a.status===200 && !!a.cookie && !a.body.includes("token"))
    check("HttpOnly Lax local cookie",a.flags.some(f=>/session_token=/.test(f)&&/HttpOnly/i.test(f)&&/SameSite=Lax/i.test(f)&&!/(;\s*Secure)/i.test(f)))
    const e=await login(employee)
    check("employee HTTP login",e.status===200 && !!e.cookie)
    const ah=headers(a.cookie), eh=headers(e.cookie)
    check("session database persistence",await db.session.count({where:{userId}})===2)
    const employeeSession = await db.session.findFirstOrThrow({where:{userId:employee.id}})
    check("session expiration scheduled",employeeSession.expiresAt>new Date() && Math.abs(+employeeSession.expiresAt - +employeeSession.createdAt - 3600000)<2000 &&
      a.flags.some(f=>/session_token=.*Max-Age=3600/i.test(f)))
    check("login audit",await db.auditLog.count({where:{actorId:userId,action:"staff.login"}})===2)
    const get=(cookie:string)=>http("get-session",undefined,cookie)
    check("session across requests",JSON.parse((await get(a.cookie)).body).staff?.userId===admin.id &&
      (await get(a.cookie)).status===200 && (await currentStaff(eh))?.role==="EMPLOYEE")
    stage="browser"
    await browser()
    const second=await login(admin)
    check("two simultaneous admin sessions",second.status===200 && second.cookie!==a.cookie &&
      await db.session.count({where:{userId:admin.id}})===2)
    check("HTTP logout",(await http("sign-out",{},second.cookie)).status===200)
    check("logout invalidates one session",(await get(second.cookie)).status===401 && (await get(a.cookie)).status===200)
    const old=await login(employee)
    check("second employee session",old.status===200)
    await db.session.update({where:{id:employeeSession.id},data:{expiresAt:new Date(Date.now()-60000)}})
    check("expired session denied",(await get(e.cookie)).status===401)
    check("sixth sign-in throttled",(await login(employee)).status===429)
    const before = Date.now()
    stage="authorization"
    const wh=headers(old.cookie)
    const shared: Permission[]=["customers.add","payments.receive","receipts.print","sales.record","reports.individual"]
    const restricted: Permission[]=["customers.edit","attendance.today","products.manage","products.prices","sales.correct","payments.correct","collections.view","billing.finalize","customers.activation","attendance.history","prices.update","refunds.issue","reports.batch","revenue.view","staff.manage","audit.view"]
    for(const action of [...shared,...restricted]) {
      check("admin allow "+action,(await requirePermission(ah,action)).userId===admin.id)
    }
    for(const action of shared) {
      check("employee allow "+action,(await requirePermission(wh,action,async actor=>actor.userId===employee.id)).userId===employee.id)
    }
    for(const action of [...restricted,"role.self" as Permission]) {
      check("employee deny "+action,await denied(requirePermission(wh,action)))
    }
    check("scope cannot grant edits",await denied(requirePermission(wh,"customers.edit",async()=>true)))
    check("denied statement target",await denied(requirePermission(wh,"reports.individual",async()=>false)))

    stage="invitations"
    const address=email("invitation")
    check("employee invitation forbidden",await denied(inviteStaff(wh,address,"ADMIN")))
    check("invalid role rejected",await inviteStaff(ah,address,"UNKNOWN" as "ADMIN")
      .then(()=>false,err=>err.message==="Invalid invitation"))
    const first=await inviteStaff(ah,address,"EMPLOYEE")
    const row=await db.invitation.findUniqueOrThrow({where:{id:first.id}})
    check("admin invitation digest, role and expiry",row.role==="EMPLOYEE" && row.issuerId===admin.id &&
      row.expiresAt>new Date() && row.tokenDigest===createHash("sha256").update(first.token).digest("hex"))
    await inviteStaff(ah,address,"ADMIN")
    check("duplicate invalidates previous invitation",!!(await db.invitation.findUniqueOrThrow({where:{id:first.id}})).revokedAt &&
      await db.invitation.count({where:{email:address,revokedAt:null}})===1)
    const race=email("race")
    const concurrent=await Promise.allSettled([inviteStaff(ah,race,"EMPLOYEE"),inviteStaff(ah,race,"EMPLOYEE")])
    check("concurrent invitations leave one active",concurrent.some(r=>r.status==="fulfilled") &&
      concurrent.every(r=>r.status==="fulfilled"||safeError(r.reason)==="P2034") &&
      await db.invitation.count({where:{email:race,revokedAt:null}})===1)
    stage="revocation"
    check("employee cannot deactivate",await denied(setStaffEnabled(wh,admin.id,false)))
    await setStaffEnabled(ah,employee.id,false)
    check("disabled staff loses all sessions",await db.session.count({where:{userId:employee.id}})===0 &&
      (await get(old.cookie)).status===401 && !await currentStaff(wh))
    await setStaffEnabled(ah,employee.id,true)
    check("reactivation leaves old cookie invalid",(await db.staff.findUniqueOrThrow({where:{userId:employee.id}})).enabled &&
      (await get(old.cookie)).status===401)
    check("admin revoke sessions",(await http("revoke-sessions",{},a.cookie)).status===200 &&
      await db.session.count({where:{userId:admin.id}})===0 && (await get(a.cookie)).status===401)
    stage="negative login"
    // Allow the configured per-peer rate window to expire naturally.
    await new Promise(resolve=>setTimeout(resolve,Math.max(0,62000-(Date.now()-before))))
    const wrong=await login({...employee,password:randomBytes(32).toString("hex")})
    check("wrong password",wrong.status===401 && !wrong.cookie)
    const unknown=await login({...employee,email:email("missing")})
    check("unknown email generic response",unknown.status===401 && unknown.body===wrong.body)
    check("missing credentials",(await http("sign-in/email",{})).status===401)
    for(const u of [disabled,unlinked]) {
      const response=await login(u)
      check(u===disabled?"disabled rejected":"unlinked rejected",response.status===401 && response.body===wrong.body && !response.cookie)
    }
    check("no sessions on rejection",await db.session.count({where:{userId}})===0)
  } finally {
    try {
      if(server.listening) await new Promise<void>(resolve=>server.close(()=>resolve()))
      if(created) {
        check("clean baseline restored",await cleanFixtures())
      }
    } finally { await db.$disconnect() }
  }
}

verifiedRun(run).then(()=>console.log("Complete",passed)).catch(err=>{
  const label=err.message?.startsWith("Failed check: ") ? err.message : safeError(err)
  console.error("Stopped",stage,label)
  reportFailure(err)
})
