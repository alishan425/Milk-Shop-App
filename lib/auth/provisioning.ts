import "./server-runtime"
import { createHash, randomUUID } from "node:crypto"
import { getDatabase } from "../database/client"
import type { Prisma, StaffRole } from "../generated/prisma/client"
import { getStaffAuth } from "./auth"

export class SetupRejected extends Error {
  constructor() { super("Account setup unavailable") }
}

export function staffEmail(value: unknown) {
  if (typeof value !== "string") throw new SetupRejected()
  const email = value.trim().toLowerCase()
  if (email.length > 254 || !/^(?!\.)(?!.*\.\.)([a-z0-9_'+.\-]*[a-z0-9_+\-])@([a-z0-9][a-z0-9\-]*\.)+[a-z]{2,}$/.test(email)) {
    throw new SetupRejected()
  }
  return email
}

export async function prepareIdentity(name: unknown, address: unknown, password: unknown) {
  const email = staffEmail(address)
  const policy = (await getStaffAuth().$context).password
  if (typeof name !== "string" || !name.trim() || name.length > 100 || /[\x00-\x1f\x7f]/.test(name) ||
      typeof password !== "string" || !password.trim() ||
      password.length < policy.config.minPasswordLength || password.length > policy.config.maxPasswordLength) {
    throw new SetupRejected()
  }
  return { email, name: name.trim(), hash: await policy.hash(password) }
}

// The caller owns the transaction. Never use a separate adapter connection inside it.
export async function insertIdentity(tx: Prisma.TransactionClient,
  identity: Awaited<ReturnType<typeof prepareIdentity>>, role: StaffRole, firebaseUid: string | null) {
  const { email, name, hash } = identity
  if (await tx.user.findFirst({ where: { email: { equals: email, mode: "insensitive" } }, select: { id: true } })) {
    throw new SetupRejected()
  }
  const id = randomUUID()
  await tx.user.create({ data: {
    id, email, name, emailVerified: true,
    accounts: { create: { id: randomUUID(), providerId: "credential", accountId: id, password: hash } },
    staff: { create: { enabled: true, role, firebaseUid } },
  } })
  return id
}

export async function redeemInvitation(input: unknown) {
  if (!input || typeof input !== "object" || Array.isArray(input) ||
      Object.keys(input).sort().join(",") !== "email,name,password,token") throw new SetupRejected()
  const { email, name, password, token } = input as Record<string, unknown>
  if (typeof token !== "string" || !/^[A-Za-z0-9_-]{43}$/.test(token)) throw new SetupRejected()
  const tokenDigest = createHash("sha256").update(token).digest("hex")
  const identity = await prepareIdentity(name, email, password)
  return getDatabase().$transaction(async tx => {
    const invite = await tx.invitation.findUnique({ where: { tokenDigest },
      include: { issuer: { select: { enabled: true, role: true } } } })
    if (!invite || invite.email !== identity.email || invite.revokedAt || invite.consumedAt ||
        invite.recipientId || !invite.issuer.enabled || invite.issuer.role !== "ADMIN" ||
        !["ADMIN", "EMPLOYEE"].includes(invite.role) || invite.expiresAt <= new Date()) throw new SetupRejected()

    const userId = await insertIdentity(tx, identity, invite.role, invite.legacyUid)
    // Recheck time at the claim. Losing a race rolls back all nested inserts.
    const now = new Date()
    const claimed = await tx.invitation.updateMany({
      where: { id: invite.id, tokenDigest, email: identity.email, consumedAt: null,
        recipientId: null, revokedAt: null, expiresAt: { gt: now }, createdAt: { lte: now } },
      data: { consumedAt: now, recipientId: userId },
    })
    if (claimed.count !== 1) throw new SetupRejected()
    await tx.auditLog.create({ data: {
      action: "staff.redeem", actorId: userId, entity: "Invitation", entityKey: invite.id,
      operationId: randomUUID(), after: { issuerId: invite.issuerId, role: invite.role },
    } })
  }, { isolationLevel: "Serializable", timeout: 15000 })
}
