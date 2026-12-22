import { requireDisposableDatabase } from "./test-target-policy"
// Called after the shared read-only preflight, empty baseline and exclusive port bind.
import { randomBytes, randomUUID } from "node:crypto"
import { verifyPassword } from "better-auth/crypto"
import { cleanFixtures } from "./development-auth-target"
import { bootstrap } from "./initial-admin"
import { getDatabase } from "../lib/database/client"
import { inviteStaff, setStaffEnabled } from "../lib/auth/staff"
import { redeemInvitation, SetupRejected } from "../lib/auth/provisioning"
import { AccessDenied, requirePermission } from "../lib/auth/authorization"

type Http = (path: string, body?: object, cookie?: string, origin?: string) =>
  Promise<{status: number; cookie: string}>

export async function runProvisioningTests(http: Http, check: (label: string, ok: unknown) => void) {
  requireDisposableDatabase()
  const db = getDatabase()
  const tag = randomUUID()
  const addresses = new Set<string>()
  function address(label: string) {
    const email = label + "-" + tag + "@example.invalid"
    addresses.add(email)
    return email
  }
  const name = "Synthetic"
  const password = randomBytes(32).toString("hex")
  const admins = [address("one"), address("two")]
  const employee = address("employee")
  const login = (email: string) => http("sign-in/email", { email, password })
  const rejects = async (data: object) => redeemInvitation(data).then(()=>false, err=>{
    if (!(err instanceof SetupRejected)) throw err
    return true
  })
  try {
    const race = await Promise.allSettled(admins.map(email=>bootstrap(name,email,password)))
    check("one concurrent bootstrap winner", race.filter(r=>r.status==="fulfilled").length===1)
    const first = await db.user.findFirstOrThrow({where:{email:{in:admins}},include:{staff:true}})
    check("one enabled first administrator",first.staff?.enabled && first.staff.role==="ADMIN" && await db.user.count()===1)
    check("duplicate bootstrap rejected",await bootstrap(name,address("repeat"),password)
      .then(()=>false, err=>err instanceof SetupRejected))
    check("no HTTP bootstrap",(await http("bootstrap",{})).status===404)
    check("signup still closed",(await http("sign-up/email",{email:employee,password,name})).status===404)
    const admin = await login(first.email)
    check("bootstrap login",admin.status===200 && admin.cookie)
    const ah = new Headers({cookie:admin.cookie})
    const issue = (email: string) => inviteStaff(ah,email,"EMPLOYEE")
    const inv = await issue(employee)
    const data = {email:employee,name,password,token:inv.token}
    const post = (input: object) => http("redeem-invitation",input)
    check("foreign origin denied",(await http("redeem-invitation",data,"","https://example.invalid")).status===403)
    check("role injection denied",(await post({...data,role:"ADMIN"})).status===400)
    check("wrong recipient denied",await rejects({...data,email:address("mismatch")}))
    check("wrong token denied",await rejects({...data,token:randomBytes(32).toString("base64url")}))
    check("weak password denied",await rejects({...data,password:password.slice(0,5)}))
    check("rejected attempts leave invitation unused",!(await db.invitation.findUniqueOrThrow({where:{id:inv.id}})).consumedAt)
    const accepted=await post(data)
    check("valid HTTP redemption without automatic session",accepted.status===201 && !accepted.cookie)
    const staff = await db.user.findUniqueOrThrow({where:{email:employee},include:{staff:true,accounts:true}})
    check("issuer-assigned employee role",staff.staff?.enabled && staff.staff.role==="EMPLOYEE")
    check("password setup through Better Auth",staff.accounts.length===1 && !!staff.accounts[0].password &&
      await verifyPassword({hash:staff.accounts[0].password,password}))
    const consumed=await db.invitation.findUniqueOrThrow({where:{id:inv.id}})
    check("consumption bound to recipient",!!consumed.consumedAt && consumed.recipientId===staff.id)
    check("4B S2 consumed invitation rejected",(await post(data)).status===400)
    const session=await login(employee)
    const eh=new Headers({cookie:session.cookie})
    check("employee login and session",(await requirePermission(eh,"payments.receive")).userId===staff.id)
    check("employee cannot issue admin invitation",await inviteStaff(eh,address("denied"),"ADMIN")
      .then(()=>false,err=>err instanceof AccessDenied && err.status===403))
    check("duplicate identity blocked",await issue(employee.toUpperCase()).then(()=>false,err=>err.message==="Account exists"))
    const expiredEmail=address("expired")
    const expired=await issue(expiredEmail)
    await db.invitation.update({where:{id:expired.id},data:{
      createdAt:new Date(Date.now()-7200000),expiresAt:new Date(Date.now()-3600000),
    }})
    check("4B S1 expired invitation rejected",(await post({...data,email:expiredEmail,token:expired.token})).status===400)
    const revokedEmail=address("revoked")
    const revoked=await issue(revokedEmail)
    await issue(revokedEmail)
    check("revoked invitation rejected",await rejects({...data,email:revokedEmail,token:revoked.token}))
    const racedEmail=address("raced")
    const burst=await inviteStaff(ah,racedEmail,"ADMIN")
    const attempt=()=>redeemInvitation({...data,email:racedEmail,token:burst.token})
    const outcomes=await Promise.allSettled([attempt(),attempt()])
    check("single concurrent redemption winner",outcomes.filter(r=>r.status==="fulfilled").length===1)
    const winner=await db.user.findUniqueOrThrow({where:{email:racedEmail},include:{staff:true,accounts:true}})
    check("one credential with assigned admin role",winner.accounts.length===1 && winner.staff?.role==="ADMIN")
    const other=await login(racedEmail)
    const oh=new Headers({cookie:other.cookie})
    const blocked=address("blocked")
    const issued=await inviteStaff(oh,blocked,"EMPLOYEE")
    await setStaffEnabled(ah,winner.id,false)
    check("disabled issuer blocked",await rejects({...data,email:blocked,token:issued.token}))
    check("disabled admin session revoked",(await http("get-session",undefined,other.cookie)).status===401)
    const conflict=address("collision")
    const pending=await issue(conflict)
    await db.staff.update({where:{userId:staff.id},data:{firebaseUid:tag}})
    await db.invitation.update({where:{id:pending.id},data:{legacyUid:tag}})
    const collision={...data,email:conflict,token:pending.token}
    check("synthetic UID collision rejected",await redeemInvitation(collision).then(()=>false,err=>err.code==="P2002"))
    const untouched=await db.invitation.findUniqueOrThrow({where:{id:pending.id}})
    check("failed nested write rolled back",!untouched.consumedAt && !untouched.recipientId &&
      await db.user.count()===3 && await db.account.count()===3 && await db.staff.count()===3)
    await db.invitation.update({where:{id:pending.id},data:{legacyUid:tag+"-2"}})
    await redeemInvitation(collision)
    check("retry preserves verified synthetic UID",!!await db.staff.findUnique({where:{firebaseUid:tag+"-2"}}))
    check("audit trail intact",await db.auditLog.count({where:{action:"staff.bootstrap",actorId:first.id}})===1 &&
      await db.auditLog.count({where:{action:"staff.redeem"}})===3 &&
      await db.auditLog.count({where:{action:"staff.redeem",entityKey:inv.id,actorId:staff.id}})===1)
    // Start a fresh limiter window if database latency made earlier requests span a minute.
    const codes: number[]=[]
    for(let i=0;i<7;i++) codes.push((await post({})).status)
    check("setup rate limit",codes.includes(429))
    check("logout",(await http("sign-out",{},session.cookie)).status===200 &&
      (await http("get-session",undefined,session.cookie)).status===401)
  } finally {
    check("seven-table auth baseline restored",await cleanFixtures([...addresses]))
  }
}
