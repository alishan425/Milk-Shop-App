import assert from "node:assert/strict"
import { createHash } from "node:crypto"
import { validatePair } from "./test-connections"
import { contract,matchContract,requireEmpty,requireHistory } from "./test-schema"
import { requireDisposableDatabase } from "./test-target-policy"

const host="ep-synthetic.test.neon.tech"
const pin=(h:string)=>createHash("sha256").update(h).digest("hex")
const fixture=(h:string)=>{
  const url=new URL("postgresql://"+h+"/milk_shop?sslmode=require")
  url.username="fixture"
  url.password="fixture"
  return url.href
}
const direct=fixture(host)
const pooled=fixture(host.replace(".","-pooler."))
const developmentOnly={DATABASE_URL:pooled,DIRECT_URL:direct,TEST_DIRECT_URL:undefined}
const pair={TEST_DIRECT_URL:direct,TEST_DATABASE_URL:pooled}
const valid=validatePair(pair,pin(host))
assert.equal(new URL(valid.pool).searchParams.get("sslmode"),"verify-full")
assert.equal(new URL(valid.direct).searchParams.get("sslmode"),"verify-full")
console.log("PASS direct and pooled verified TLS")
for (const [label,input,expected] of [
  ["missing",{},pin(host)],
  ["development names only",developmentOnly,pin(host)],
  ["no pin",pair,""],
  ["wrong branch",pair,pin("ep-other.test.neon.tech")],
  ["mismatched pair",{...pair,TEST_DATABASE_URL:pooled.replace("synthetic","other")},pin(host)],
  ["unpooled",{...pair,TEST_DATABASE_URL:direct},pin(host)],
  ["roles",{...pair,TEST_DIRECT_URL:direct.replace("fixture:","other:")},pin(host)],
  ["database",{...pair,TEST_DIRECT_URL:direct.replace("milk_shop","other")},pin(host)],
  ["TLS disabled",{...pair,TEST_DIRECT_URL:direct.replace("require","disable")},pin(host)],
  ["TLS missing",{...pair,TEST_DIRECT_URL:direct.split("?")[0]},pin(host)],
  ["SSL override",{...pair,TEST_DIRECT_URL:direct+"&sslmode=disable"},pin(host)],
  ["startup override",{...pair,TEST_DIRECT_URL:direct+"&options=other"},pin(host)],
  ["channel binding",{...pair,TEST_DIRECT_URL:direct+"&channel_binding=disable"},pin(host)],
  ["foreign port",{...pair,TEST_DIRECT_URL:direct.replace("/milk_shop",":5433/milk_shop")},pin(host)],
] as const) {
  assert.throws(()=>validatePair(input,expected))
  console.log("PASS reject",label)
}
assert.throws(()=>requireEmpty(true))
assert.throws(()=>requireEmpty(undefined))
requireEmpty(false)
assert.throws(()=>requireHistory([]))
assert.throws(()=>requireHistory([{migration_name:"wrong",checksum:"wrong",finished_at:null,rolled_back_at:null}]))
console.log("PASS occupied or unknown baseline and missing or incorrect history rejected")
assert.throws(()=>requireDisposableDatabase())
assert.throws(()=>matchContract("tables",["Staff"],["Other"]))
assert.equal(contract.tables,20)
assert.equal(contract.unique,40)
assert.equal(contract.foreign,24)
assert.equal(contract.checks,21)
console.log("PASS closed gate and contract checks",contract)
