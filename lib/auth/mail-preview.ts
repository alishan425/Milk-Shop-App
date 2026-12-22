import "./server-runtime"
import {z} from "zod"

const titles={invite:"Join Milk Shop",setup:"Set up your staff account",reset:"Reset your password",security:"Your password changed"}
type Kind=keyof typeof titles
const config=z.strictObject({mode:z.enum(["disabled","preview"]),timeout:z.number().int().min(10).max(5000)})
export function template(kind:Kind){
  const reset=kind==="reset"
  const notice=kind==="security"
  const link="https://example.invalid/staff/"+(reset?"reset":"invite")+"#demo-only"
  const help=notice?"If you did not make this change, contact the shop administrator immediately.":
    "This link expires in "+(reset?15:30)+" minutes. If it expires, ask your administrator for help. Ignore unexpected requests."
  const subject=titles[kind]
  return {subject,text:["Milk Shop · Preview",subject,notice?"":link,help].filter(Boolean).join("\n\n"),
    html:`<!doctype html><html lang="en"><meta name="viewport" content="width=device-width, initial-scale=1"><meta charset="utf-8">
    <body style="background:#eff6f9;font:16px/1.6 Arial;color:#14324b;padding:4%">
    <main style="max-width:540px;margin:auto;background:white;padding:6%;border-radius:16px">
    <strong style="color:#086b71">Milk Shop · Preview</strong><h1 style="font-size:24px">${subject}</h1>
    ${notice?"":`<a style="display:inline-block;background:#086b71;color:white;padding:12px 18px;border-radius:8px" href="${link}">Continue securely</a>
    <p style="overflow-wrap:anywhere">Or copy this address into your browser<br>${link}</p>`}
    <p>${help}</p><small>Milk Shop Management System · Staff access</small></main></body></html>`}
}

// No recipient or real token enters this test transport.
export function previewDelivery(settings:unknown,sink?:(message:ReturnType<typeof template>)=>Promise<void>){
  const options=config.parse(settings)
  const attempted=new Set<string>()
  return async(kind:Kind,operation:string)=>{
    if(!sink || options.mode==="disabled") return "unavailable"
    if(attempted.has(operation))return "duplicate"
    attempted.add(operation)
    let timer:ReturnType<typeof setTimeout>|undefined
    try{
      await Promise.race([sink(template(kind)),new Promise<never>((_,reject)=>{
        timer=setTimeout(()=>reject(Error()),options.timeout)
      })])
      return "previewed"
    }catch{return "unconfirmed"}
    finally{clearTimeout(timer)}
  }
}
