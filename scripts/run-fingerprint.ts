import { createHash } from "node:crypto"
import { mkdirSync, writeFileSync } from "node:fs"

export function persistRun(prefix:string) {
  const folder=".tools/run-1-preview/runs"
  mkdirSync(folder,{recursive:true})
  const digest=createHash("sha256").update(prefix).digest("hex")
  writeFileSync(folder+"/"+digest+".txt",new Date().toISOString()+"\n",{flag:"wx",flush:true})
}
