import { execFileSync } from "node:child_process"
import { readFileSync } from "node:fs"
import { testConnections } from "./test-connections"
import { inspectTarget, testClient } from "./test-schema"

type Pair=ReturnType<typeof testConnections>
let active: Pair | undefined

export function requireDisposableDatabase() {
  if (!active) throw Error("No verified test run")
  return active
}

// Restrict error output to known diagnostics. Never serialize driver errors or configuration.
export function reportFailure(error:unknown) {
  const message=error instanceof Error ? error.message : ""
  console.error(/^(?:Missing _prisma_migrations table|Empty _prisma_migrations history|Migration history or checksum mismatch|Nonempty application tables|Unexpected database, schema or PostgreSQL version|Unsafe test process environment|No verified test run|Testing branch busy|Incompatible [a-z ]+ \(expected \d+, found \d+\)|Test configuration refused\. Check pin, endpoint pair, database, role and TLS\.|A dedicated \.env\.test\.local with exactly two TEST entries is required)$/.test(message)
    ? message : "Test verification or execution failed. No driver details printed.")
  process.exitCode=1
}

export async function verifiedRun(work?:()=>Promise<void>) {
  if (active || process.version.slice(1)!==readFileSync(".nvmrc","utf8").trim() ||
      execFileSync("git",["branch","--show-current"],{encoding:"utf8"}).trim()!=="migration/neon-postgresql") throw Error()
  const pair=testConnections()
  const direct=testClient(pair.direct)
  const pooled=testClient(pair.pool)
  // An idle socket error must not terminate the process before fixture cleanup.
  let disconnected=false
  for (const client of [direct,pooled]) client.on("error",()=>{ disconnected=true })
  try {
    await direct.connect()
    if (work && !(await direct.query("SELECT pg_try_advisory_lock(510051) AS acquired")).rows[0].acquired)
      throw Error("Testing branch busy")
    await pooled.connect()
    const failures:unknown[]=[]
    for (const [label,c] of [["direct",direct],["pooled",pooled]] as const) {
      console.log("Inspecting testing",label)
      try { await inspectTarget(c) } catch(error) { failures.push(error) }
    }
    if (failures.length) throw failures[0]
    if (disconnected) throw Error("Preflight connection lost")
    console.log("PASS both testing targets including migration history")
    if (work) {
      // Keep the advisory lock session and the pooled verifier live during long browser runs.
      let ping: Promise<void> | undefined
      const timer=setInterval(()=>{
        if (ping || disconnected) return
        ping=Promise.allSettled([direct.query("SELECT 1"), pooled.query("SELECT 1")]).then(results=>{
          if (results.some(r=>r.status==="rejected")) disconnected=true
          ping=undefined
        })
      },10000)
      active=pair
      try { await work() }
      finally {
        clearInterval(timer)
        await ping
        active=undefined
        if (disconnected) throw Error("Connection lost. Repeat read-only verification.")
        await inspectTarget(direct)
        await inspectTarget(pooled)
        console.log("PASS both testing targets empty after run")
      }
    }
  } finally {
    active=undefined
    await Promise.allSettled([direct.end(),pooled.end()])
  }
}
