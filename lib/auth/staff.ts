import "./server-runtime"
import { createHash, randomBytes, randomUUID } from "node:crypto"
import { getDatabase } from "../database/client"
import type { Prisma, StaffRole } from "../generated/prisma/client"
import { staffEmail } from "./provisioning"
import { AccessDenied, requirePermission } from "./authorization"

async function manage<T>(headers: Headers, change: (tx: Prisma.TransactionClient, actor: string) => Promise<T>) {
  const actor = await requirePermission(headers, "staff.manage")
  return getDatabase().$transaction(async tx => {
    const admin = await tx.staff.findUnique({ where: { userId: actor.userId } })
    if (!admin?.enabled || admin.role !== "ADMIN") throw new AccessDenied(403)
    return change(tx, actor.userId)
  }, { isolationLevel: "Serializable" })
}

// For a future trusted delivery worker only. Never log or return the token to a browser.
export class Conflict extends Error {}

export function inviteStaff(headers: Headers, address: string, role: StaffRole, portal?: { replace?:string }) {
  return manage(headers, async (tx, issuerId) => {
    const email = staffEmail(address)
    if (!["ADMIN", "EMPLOYEE"].includes(role)) {
      throw new Error("Invalid invitation")
    }
    if (await tx.user.findUnique({ where: { email } })) throw new Conflict("Account exists")
    const now = new Date()
    if (portal) {
      if (role !== "EMPLOYEE") throw new AccessDenied(403)
      const previous = await tx.invitation.findMany({
        where:{email, revokedAt:null, consumedAt:null},
        select:{id:true, role:true, legacyUid:true}
      })
      if (portal.replace ? previous.length!==1 || previous[0].id!==portal.replace ||
          previous[0].role!=="EMPLOYEE" || previous[0].legacyUid!==null : previous.length>0)
        throw new Conflict()
    }
    await tx.invitation.updateMany({
      where: { email, consumedAt: null, revokedAt: null }, data: { revokedAt: now },
    })
    const token = randomBytes(32).toString("base64url")
    const { id } = await tx.invitation.create({
      data: { email, role, issuerId, createdAt: now, expiresAt: new Date(now.getTime() + 1800000),
        tokenDigest: createHash("sha256").update(token).digest("hex") },
    })
    await tx.auditLog.create({ data: {
      actorId: issuerId, action: portal?.replace ? "staff.reissue" : "staff.invite", entity: "Invitation", entityKey: id, operationId: randomUUID(),
      ...(portal?.replace ? {before:{previousId:portal.replace}} : {}),
    } })
    return { id, token }
  })
}

export function setStaffEnabled(headers: Headers, userId: string, enabled: boolean, employeeOnly=false) {
  return manage(headers, async (tx, actorId) => {
    if (actorId === userId || typeof enabled !== "boolean") throw new AccessDenied(403)
    const old = await tx.staff.findUniqueOrThrow({ where: { userId } })
    if (employeeOnly && old.role!=="EMPLOYEE") throw new AccessDenied(403)
    if (old.enabled === enabled) return
    await tx.staff.update({ where: { userId }, data: { enabled } })
    await tx.session.deleteMany({ where: { userId } })
    await tx.auditLog.create({ data: {
      actorId, action: "staff.activation", entity: "Staff", entityKey: userId, operationId: randomUUID(),
      before: { enabled: old.enabled }, after: { enabled },
    } })
  })
}

export function revokeEmployee(headers:Headers,id:string) {
  return manage(headers,async(tx,actorId)=>{
    const result=await tx.invitation.updateMany({
      where:{id,role:"EMPLOYEE",legacyUid:null,consumedAt:null,revokedAt:null},
      data:{revokedAt:new Date()}
    })
    if(result.count!==1) throw new Conflict()
    await tx.auditLog.create({data:{actorId,action:"staff.revoke",entity:"Invitation",
      entityKey:id,operationId:randomUUID()}})
  })
}
