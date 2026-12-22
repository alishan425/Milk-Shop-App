import assert from "node:assert/strict"
import {mkdirSync,writeFileSync} from "node:fs"
import {previewDelivery,template} from "../lib/auth/mail-preview"

async function run(){
  const dir=".tools/run-1-preview/"
  mkdirSync(dir,{recursive:true})
  const config={mode:"preview",timeout:50}
  assert.throws(()=>previewDelivery({...config,mode:"smtp"}))
  assert.throws(()=>previewDelivery({...config,timeout:0}))
  assert.equal(await previewDelivery(config)("reset","one"),"unavailable")
  let count=0
  const send=previewDelivery(config,async()=>{count++})
  for(const kind of ["invite","setup","reset","security"] as const){
    const {html,text}=template(kind)
    assert(html.includes("Milk Shop") && text.includes("Preview"))
    assert(kind==="security"?!html.includes("href"):text.includes("example.invalid") && text.includes(kind==="reset"?"15":"30"))
    writeFileSync(dir+kind+".html",html)
    writeFileSync(dir+kind+".txt",text)
    assert.deepEqual(await Promise.all([send(kind,kind),send(kind,kind)]),["previewed","duplicate"])
  }
  assert.equal(count,4)
  assert.equal(await previewDelivery(config,async()=>{throw Error("private")})("invite","x"),"unconfirmed")
  assert.equal(await previewDelivery(config,()=>new Promise(()=>{}))("invite","y"),"unconfirmed")
  console.log("PASS four offline templates, config, missing transport, duplicate, error and timeout")
}
void run()
