import { randomUUID } from "node:crypto"
import { createPrismaClient, getDatabase } from "../lib/database/client"
import { requireDisposableDatabase } from "./test-target-policy"

export const runId=randomUUID()
const addresses=new Set<string>()
export function fixtureEmail(label:string) {
  if (!/^[a-z]+$/.test(label)) throw Error("Invalid fixture label")
  const email="test-"+runId+"-"+label+"@example.invalid"
  addresses.add(email)
  return email
}
export function installTestDatabase() {
  const {pool}=requireDisposableDatabase()
  if (process.env.NODE_ENV!=="test" || process.env.DATABASE_URL || process.env.DIRECT_URL ||
      "milkShopPrisma" in globalThis) throw Error("Test process is not isolated")
  const db=createPrismaClient(pool,false)
  Object.assign(globalThis,{milkShopPrisma:db})
  return db
}

export async function emptyAuth(db:ReturnType<typeof getDatabase>) {
  const [row] = await db.$queryRaw<{empty: boolean}[]>`
    SELECT NOT EXISTS (
      SELECT 1 FROM public."user" UNION ALL SELECT 1 FROM public."Staff"
      UNION ALL SELECT 1 FROM public."account" UNION ALL SELECT 1 FROM public."session"
      UNION ALL SELECT 1 FROM public."verification" UNION ALL SELECT 1 FROM public."Invitation"
      UNION ALL SELECT 1 FROM public."AuditLog"
    ) AS empty`
  return row.empty
}

// Only parent identities registered by this process on a verified empty, locked branch.
// Resolve immutable row IDs inside the transaction. Reject unrelated rows before deleting.
export async function cleanFixtures() {
  const {direct}=requireDisposableDatabase()
  if (!addresses.size) throw Error("Empty fixture registry")
  const emails={in:[...addresses]}
  for(let attempt=1;attempt<=3;attempt++) {
    const db=createPrismaClient(direct,true)
    try {
      await db.$transaction(async tx=>{
        const users=await tx.user.findMany({where:{email:emails,name:"Synthetic"},select:{id:true}})
        const owners={in:users.map(u=>u.id)}
        const userId=owners
        const sessions=await tx.session.findMany({where:{userId},select:{id:true}})
        const accounts=await tx.account.findMany({where:{userId,providerId:"credential"},select:{id:true}})
        const verifications=await tx.verification.findMany({where:{value:owners},select:{id:true}})
        const invitations=await tx.invitation.findMany({where:{issuerId:owners,email:emails,
          OR:[{recipientId:null},{recipientId:owners}]},select:{id:true}})
        const logs=await tx.auditLog.findMany({where:{actorId:owners,action:{in:[
          "staff.bootstrap","staff.redeem","staff.invite","staff.login","staff.activation","staff.revoke","staff.reissue",
        ]}},select:{id:true}})
        const profiles=await tx.staff.findMany({where:{userId},select:{userId:true}})
        if (await tx.user.count()!==users.length || await tx.session.count()!==sessions.length ||
            await tx.account.count()!==accounts.length || await tx.verification.count()!==verifications.length ||
            await tx.invitation.count()!==invitations.length || await tx.auditLog.count()!==logs.length ||
            await tx.staff.count()!==profiles.length) throw Error("Unrecognized rows, refusing cleanup")
        const ids=(rows:{id:string}[])=>({in:rows.map(r=>r.id)})
        await tx.verification.deleteMany({where:{id:ids(verifications),value:owners}})
        await tx.session.deleteMany({where:{id:ids(sessions),userId}})
        await tx.invitation.deleteMany({where:{id:ids(invitations),issuerId:owners,email:emails}})
        await tx.auditLog.deleteMany({where:{id:{in:logs.map(r=>r.id)},actorId:owners}})
        await tx.account.deleteMany({where:{id:ids(accounts),userId,providerId:"credential"}})
        await tx.staff.deleteMany({where:{userId:{in:profiles.map(p=>p.userId)}}})
        await tx.user.deleteMany({where:{id:owners,email:emails,name:"Synthetic"}})
      },{isolationLevel:"Serializable",timeout:60000,maxWait:15000})
      return await emptyAuth(db)
    } catch(error) {
      if(attempt===3) throw error
      await new Promise(resolve=>setTimeout(resolve,attempt*1000))
    } finally { await db.$disconnect() }
  }
  return false
}
