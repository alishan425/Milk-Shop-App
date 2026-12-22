import { requireDisposableDatabase } from "./test-target-policy"
import { createDirectTestClient } from "../lib/database/client"
import { localOrigin } from "../lib/auth/auth"
import { execFileSync } from "node:child_process"
import { createHash } from "node:crypto"
import { readFileSync } from "node:fs"
import { loadEnvConfig } from "@next/env"
import { Client } from "pg"
import { developmentUrl } from "../lib/database/connection"

const migration = "20261221133059_initial_schema"

export async function verifyTarget(check: (name: string, ok: unknown) => void) {
  if (execFileSync("git", ["branch","--show-current"], {encoding:"utf8"}).trim() !== "migration/neon-postgresql") throw Error()
  loadEnvConfig(process.cwd(), true, { info() {}, error() { throw Error() } })
  const secret = process.env.BETTER_AUTH_SECRET ?? ""
  check("local configuration", process.version.slice(1) === readFileSync(".nvmrc","utf8").trim() && process.env.BETTER_AUTH_URL === localOrigin &&
    secret.trim().length >= 32 && Math.log2(new Set(secret).size) * secret.length >= 120 &&
    !process.env.BETTER_AUTH_SECRETS && !process.env.VERCEL && process.env.NODE_TLS_REJECT_UNAUTHORIZED !== "0" &&
    !Object.keys(process.env).some(k => /^PG(HOST|HOSTADDR|PORT|DATABASE|SERVICE|OPTIONS|SSLMODE)$/i.test(k)))
  const direct = developmentUrl("DIRECT_URL")
  const pool = developmentUrl("DATABASE_URL")
  check("allowlisted endpoint pair", new URL(pool).hostname.replace("-pooler.", ".") === new URL(direct).hostname)
  const sql = readFileSync("prisma/migrations/"+migration+"/migration.sql","utf8")
  const checksums = [sql,sql.replaceAll("\r\n","\n")].map(s => createHash("sha256").update(s).digest("hex"))
  for (const url of [direct,pool]) {
    const c = new Client({connectionString:url,enableChannelBinding:true,connectionTimeoutMillis:15000})
    try {
      await c.connect()
      await c.query("BEGIN READ ONLY")
      const [r] = (await c.query(`SELECT current_database()='milk_shop' AND current_schema()='public'
        AND current_setting('server_version_num')::int=180007 AS ok,
        (SELECT count(*) FROM pg_tables WHERE schemaname='public' AND tablename IN
         ('user','account','session','verification','Staff','Invitation','AuditLog')) AS tables`)).rows
      const rows = (await c.query(`SELECT migration_name,checksum,finished_at,rolled_back_at FROM public."_prisma_migrations"`)).rows
      check(url===direct?"direct read-only target":"pooled read-only target", r.ok && r.tables==="7" &&
        rows.length===1 && rows[0].migration_name===migration && checksums.includes(rows[0].checksum) &&
        rows[0].finished_at && !rows[0].rolled_back_at)
      await c.query("ROLLBACK")
    } finally { await c.end() }
  }
}

// A single snapshot avoids seven network round trips inside a short transaction.
export async function emptyAuth(db: ReturnType<typeof createDirectTestClient>) {
  const [row] = await db.$queryRaw<{empty: boolean}[]>`
    SELECT NOT EXISTS (
      SELECT 1 FROM public."user" UNION ALL SELECT 1 FROM public."Staff"
      UNION ALL SELECT 1 FROM public."account" UNION ALL SELECT 1 FROM public."session"
      UNION ALL SELECT 1 FROM public."verification" UNION ALL SELECT 1 FROM public."Invitation"
      UNION ALL SELECT 1 FROM public."AuditLog"
    ) AS empty`
  return row.empty
}

// Called only after verifyTarget and the empty seven-table baseline gate.
// A failed test may have lost its pooled connection. Use a fresh guarded client
// on each attempt. Exact random addresses make retries safe after a lost commit reply.
export async function cleanFixtures(addresses: string[]) {
  requireDisposableDatabase()
  if (!addresses.length || addresses.some(s=>!s.endsWith("@example.invalid") ||
      !/[0-9a-f]{8}-(?:[0-9a-f]{4}-){3}[0-9a-f]{12}/.test(s))) throw Error("Unsafe fixture scope")
  const emails = { in: addresses }
  for (let attempt=1; attempt<=3; attempt++) {
    const db = createDirectTestClient()
    try {
      const owned = await db.user.findMany({where:{email:emails,name:"Synthetic"},select:{id:true}})
      const owners = { in: owned.map(u=>u.id) }
      await db.$transaction(async tx => {
        await tx.verification.deleteMany({where:{value:owners}})
        await tx.session.deleteMany({where:{userId:owners}})
        await tx.invitation.deleteMany({where:{issuerId:owners,email:emails}})
        await tx.auditLog.deleteMany({where:{actorId:owners,action:{in:[
          "staff.bootstrap","staff.redeem","staff.invite","staff.login","staff.activation",
        ]}}})
        await tx.account.deleteMany({where:{userId:owners,providerId:"credential"}})
        await tx.staff.deleteMany({where:{userId:owners}})
        await tx.user.deleteMany({where:{id:owners,email:emails,name:"Synthetic"}})
      }, {timeout:30000,maxWait:15000})
      return await emptyAuth(db)
    } catch (err) {
      if (attempt===3) throw err
      await new Promise(resolve=>setTimeout(resolve,attempt*1000))
    } finally { await db.$disconnect() }
  }
  return false
}
