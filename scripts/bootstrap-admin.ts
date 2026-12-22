import { createInterface } from "node:readline/promises"
import { Writable } from "node:stream"
import { verifyTarget } from "./development-auth-target"
import { bootstrap } from "./initial-admin"
import { getDatabase } from "../lib/database/client"

async function main() {
  if (!process.stdin.isTTY || !process.stdout.isTTY || process.argv.length !== 2) throw Error()
  await verifyTarget((_,ok)=>{ if(!ok) throw Error() })
  const db = getDatabase()
  const silent = new Writable({ write(_chunk, _encoding, done) { done() } })
  const terminal = createInterface({input:process.stdin,output:silent,terminal:true,historySize:0})
  const ask = async (prompt:string) => {
    process.stdout.write(prompt + " (hidden) ")
    const value = await terminal.question("")
    process.stdout.write("\n")
    return value
  }
  try {
    if (await ask("Verified local operator only. Type INITIAL ADMIN to confirm development setup") !== "INITIAL ADMIN") throw Error()
    const name = await ask("Name")
    const address = await ask("Verified staff email")
    if (address !== await ask("Repeat verified email")) throw Error()
    const password = await ask("New password")
    if (password !== await ask("Repeat password")) throw Error()
    await bootstrap(name, address, password)
    console.log("Initial administrator created. Sign in separately.")
  } finally {
    terminal.close()
    await db.$disconnect()
  }
}

main().catch(() => {
  console.error("Bootstrap refused or failed. Verify the development target and initial state before retrying.")
  process.exitCode = 1
})
