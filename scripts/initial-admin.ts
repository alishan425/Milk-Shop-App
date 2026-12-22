// CLI-only service. Never import into the HTTP layer.
import { getDatabase } from "../lib/database/client"
import { insertIdentity, prepareIdentity, SetupRejected } from "../lib/auth/provisioning"

export async function bootstrap(name: string, address: string, password: string) {
  const identity = await prepareIdentity(name, address, password)
  return getDatabase().$transaction(async tx => {
    if (await tx.user.count() || await tx.staff.count() ||
        await tx.auditLog.findFirst({where:{action:"staff.bootstrap"},select:{id:true}})) throw new SetupRejected()
    const id = await insertIdentity(tx, identity, "ADMIN", null)
    // Stable audit tuple is a second guard against concurrent first-use attempts.
    await tx.auditLog.create({ data: {
      actorId: id, entity: "Staff", entityKey: "initial", operationId: "initial-admin-v1",
      action: "staff.bootstrap", after: { userId: id, role: "ADMIN" },
    } })
  }, { isolationLevel: "Serializable", timeout: 15000 })
}
