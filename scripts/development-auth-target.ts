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
