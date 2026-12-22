import { createHash } from "node:crypto"
import { readFileSync } from "node:fs"
import { Client } from "pg"

const migration="20261221133059_initial_schema"
const source=readFileSync("prisma/migrations/"+migration+"/migration.sql","utf8")
const sql=source.replaceAll("\r\n","\n")
const hashes=[sql,sql.replaceAll("\n","\r\n")].map(text=>createHash("sha256").update(text).digest("hex"))
const tables=[...sql.matchAll(/CREATE TABLE "(\w+)" \(\n([\s\S]*?)\n\);/g)]
const names=tables.map(t=>t[1])
const identifiers=(value:string)=>[...value.matchAll(/"(\w+)"/g)].map(m=>m[1]).join(",")
const columns=tables.flatMap(([,table,body])=>[...body.matchAll(/^ +"(\w+)" ("?\w+"?(?:\([\d, ]+\))?)(.*)$/gm)]
  .map(([,name,type,tail])=>[table,name,type.replaceAll('"','').replace("BIGSERIAL","BIGINT")
    .replace("TIMESTAMPTZ(3)","TIMESTAMP(3) WITH TIME ZONE").replace("DECIMAL","NUMERIC").replaceAll(" ","").toUpperCase(),tail.includes("NOT NULL")].join(":")))
const keys=[...sql.matchAll(/CREATE UNIQUE INDEX "(\w+)" ON "(\w+)"\(([^)]+)\)/g)]
  .map(([,name,table,fields])=>[table,name,identifiers(fields)].join(":"))
for (const [,table,body] of tables) {
  const pk=body.match(/CONSTRAINT "(\w+)" PRIMARY KEY \(([^)]+)\)/)
  if (!pk) throw Error("Unsupported table definition")
  keys.push([table,pk[1],identifiers(pk[2])].join(":"))
}
const foreign=[...sql.matchAll(/ALTER TABLE "(\w+)" ADD CONSTRAINT "(\w+)" FOREIGN KEY \((.+?)\) REFERENCES "(\w+)"\((.+?)\) ON DELETE (\w+) ON UPDATE (\w+)/g)]
  .map(([,table,key,fields,target,refs,del,update])=>[table,key,identifiers(fields),target,identifiers(refs),del[0].toLowerCase(),update[0].toLowerCase()].join(":"))
const checks=[...sql.matchAll(/ALTER TABLE "(\w+)" ADD CONSTRAINT "(\w+)"\s+CHECK/g)].map(m=>m[1]+":"+m[2])
const enums=[...sql.matchAll(/CREATE TYPE "(\w+)" AS ENUM \((.*)\)/g)].map(m=>m[1]+":"+m[2].replace(/[ ']/g,""))
const countSql=names.map(n=>'SELECT 1 FROM public."'+n+'"').join(" UNION ALL ")

export function matchContract(label:string,expected:string[],actual:string[]) {
  if (!expected.length || expected.length!==actual.length || [...expected].sort().join("|")!==[...actual].sort().join("|")) {
    throw Error("Incompatible "+label+" (expected "+expected.length+", found "+actual.length+")")
  }
}

export const contract={tables:names.length,columns:columns.length,unique:keys.length,foreign:foreign.length,checks:checks.length,enums:enums.length}

export function testClient(connectionString:string) {
  return new Client({connectionString,enableChannelBinding:true,keepAlive:true,keepAliveInitialDelayMillis:10000,connectionTimeoutMillis:15000,query_timeout:20000})
}

export function requireEmpty(occupied:unknown) {
  if (occupied!==false) throw Error("Nonempty application tables")
}

export function requireHistory(rows:{migration_name:string;checksum:string;finished_at:unknown;rolled_back_at:unknown}[]) {
  if (!rows.length) throw Error("Empty _prisma_migrations history")
  if (rows.length!==1 || rows[0].migration_name!==migration || !hashes.includes(rows[0].checksum) ||
      !rows[0].finished_at || rows[0].rolled_back_at) throw Error("Migration history or checksum mismatch")
}

export async function inspectTarget(c:Client) {
  await c.query("BEGIN READ ONLY")
  try {
    const [identity]=(await c.query(`SELECT current_database()='milk_shop' AND current_schema()='public'
      AND current_setting('server_version_num')::int BETWEEN 180000 AND 189999 AS ok,
      current_setting('server_version_num')::int AS version,
      to_regclass('public._prisma_migrations') IS NOT NULL AS metadata`)).rows
    if (!identity.ok) throw Error("Unexpected database, schema or PostgreSQL version")
    const values=async (q:string)=>(await c.query(q)).rows.map(r=>String(r.v))
    matchContract("tables",names,await values(`SELECT tablename v FROM pg_tables WHERE schemaname='public' AND tablename<>'_prisma_migrations'`))
    matchContract("columns",columns,await values(`SELECT concat_ws(':',t.relname,a.attname,
      upper(replace(replace(format_type(a.atttypid,a.atttypmod),'"',''),' ','')),a.attnotnull::text) v
      FROM pg_attribute a JOIN pg_class t ON t.oid=a.attrelid
      WHERE t.relnamespace='public'::regnamespace AND t.relkind='r' AND t.relname<>'_prisma_migrations'
      AND a.attnum>0 AND NOT a.attisdropped`))
    matchContract("unique keys",keys,await values(`SELECT concat_ws(':',t.relname,i.relname,
      (SELECT string_agg(a.attname,',' ORDER BY k.n) FROM unnest(x.indkey) WITH ORDINALITY k(id,n)
       JOIN pg_attribute a ON a.attrelid=t.oid AND a.attnum=k.id)) v
      FROM pg_index x JOIN pg_class t ON t.oid=x.indrelid JOIN pg_class i ON i.oid=x.indexrelid
      WHERE t.relnamespace='public'::regnamespace AND t.relname<>'_prisma_migrations'
      AND x.indisunique AND x.indisvalid AND x.indpred IS NULL`))
    matchContract("foreign keys",foreign,await values(`SELECT concat_ws(':',t.relname,f.conname,
      (SELECT string_agg(a.attname,',' ORDER BY k.n) FROM unnest(f.conkey) WITH ORDINALITY k(id,n)
       JOIN pg_attribute a ON a.attrelid=t.oid AND a.attnum=k.id),r.relname,
      (SELECT string_agg(a.attname,',' ORDER BY k.n) FROM unnest(f.confkey) WITH ORDINALITY k(id,n)
       JOIN pg_attribute a ON a.attrelid=r.oid AND a.attnum=k.id),f.confdeltype,f.confupdtype) v
      FROM pg_constraint f JOIN pg_class t ON t.oid=f.conrelid JOIN pg_class r ON r.oid=f.confrelid
      WHERE f.connamespace='public'::regnamespace AND r.relnamespace='public'::regnamespace
      AND f.contype='f' AND f.convalidated`))
    matchContract("check constraints",checks,await values(`SELECT concat_ws(':',t.relname,f.conname) v
      FROM pg_constraint f JOIN pg_class t ON t.oid=f.conrelid WHERE f.connamespace='public'::regnamespace
      AND t.relname<>'_prisma_migrations' AND f.contype='c' AND f.convalidated`))
    matchContract("enums",enums,await values(`SELECT concat_ws(':',t.typname,string_agg(e.enumlabel,',' ORDER BY e.enumsortorder)) v
      FROM pg_type t JOIN pg_enum e ON e.enumtypid=t.oid WHERE t.typnamespace='public'::regnamespace GROUP BY t.typname`))
    await c.query("SET LOCAL row_security = off")
    requireEmpty((await c.query("SELECT EXISTS ("+countSql+") AS occupied")).rows[0].occupied)
    console.log("PASS PostgreSQL",identity.version,"empty application tables and schema",contract)
    if (!identity.metadata) throw Error("Missing _prisma_migrations table")
    const rows=(await c.query('SELECT migration_name,checksum,finished_at,rolled_back_at FROM public."_prisma_migrations"')).rows
    console.log("Migration records",rows.length)
    requireHistory(rows)
  } finally { await c.query("ROLLBACK") }
}
