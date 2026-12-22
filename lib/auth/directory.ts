import "./server-runtime"
import {z} from "zod"
import {getDatabase} from "../database/client"
import {Conflict, inviteStaff, revokeEmployee, setStaffEnabled} from "./staff"

const id=z.string().regex(/^[\w-]{1,128}$/)
const day=z.iso.date().refine(v=>v>="1900-01-01" && v<"9999-12-31")
const page=z.string().regex(/^[1-9]\d{0,3}$/).default("1").transform(Number)
const search=z.string().trim().max(80).refine(v=>!/[\\%\u0000-\u001f]/.test(v)).default("")
const events=["staff.login","staff.invite","staff.bootstrap","staff.activation","staff.redeem","staff.revoke","staff.reissue"] as const
export const filters=z.discriminatedUnion("view",[
  z.strictObject({view:z.literal("people"),page,search,status:z.enum(["active","inactive","all"]).default("all")}),
  z.strictObject({view:z.literal("invites"),page,search}),
  z.strictObject({view:z.literal("audit"),page,search,action:z.enum(events).optional(),from:day.optional(),until:day.optional()})
]).refine(v=>v.view!=="audit" || !v.from || !v.until || v.from<=v.until)
export const command=z.discriminatedUnion("op",[
  z.strictObject({op:z.literal("invite"),email:z.string().trim().max(254).email()}),
  z.strictObject({op:z.enum(["reissue","revoke"]),id}),
  z.strictObject({op:z.literal("status"),id,enabled:z.boolean()})
])
export async function change(headers:Headers,input:z.output<typeof command>){
  if(input.op==="status") return setStaffEnabled(headers,input.id,input.enabled,true)
  if(input.op==="revoke") return revokeEmployee(headers,input.id)
  if(input.op==="invite") await inviteStaff(headers,input.email,"EMPLOYEE",{})
  else {
    const row=await getDatabase().invitation.findUnique({where:{id:input.id},select:{email:true}})
    if(!row) throw new Conflict()
    await inviteStaff(headers,row.email,"EMPLOYEE",{replace:input.id})
  }
  return {delivery:"unavailable"}
}

export async function list(input:z.output<typeof filters>){
  const db=getDatabase()
  const args={skip:(input.page-1)*10,take:11}
  const match={contains:input.search.replaceAll("_","\\_"),mode:"insensitive" as const}
  const person={OR:[{name:match},{email:match}]}
  const pack=(rows:unknown[])=>({items:rows.slice(0,10),more:rows.length>10})
  if(input.view==="people"){
    const rows=await db.staff.findMany({...args,orderBy:[{user:{name:"asc"}},{userId:"asc"}],
      where:{user:person,enabled:input.status==="all"?undefined:input.status==="active"},
      select:{userId:true,enabled:true,role:true,user:{select:{name:true,email:true}}}})
    return pack(rows.map(r=>({id:r.userId,title:r.user.name,detail:r.user.email,category:r.role,state:r.enabled?"Active":"Inactive"})))
  }
  if(input.view==="invites"){
    const rows=await db.invitation.findMany({...args,orderBy:[{createdAt:"desc"},{id:"desc"}],
      where:{email:match,role:"EMPLOYEE",legacyUid:null,consumedAt:null,revokedAt:null},
      select:{id:true,email:true,expiresAt:true}})
    return pack(rows.map(r=>({id:r.id,title:r.email,date:r.expiresAt,category:"Expires",state:+r.expiresAt<=Date.now()?"Expired":"Pending"})))
  }
  // Modern Karachi business days are UTC+05. Derive the next midnight separately.
  const midnight=(s:string)=>new Date(s+"T00:00:00+05:00")
  const rows=await db.auditLog.findMany({...args,orderBy:[{recordedAt:"desc"},{id:"desc"}],
    where:{action:input.action??{in:[...events]},actor:input.search?{user:person}:undefined,
      recordedAt:{gte:input.from?midnight(input.from):undefined,lt:input.until?new Date(+midnight(input.until)+86400000):undefined}},
    select:{id:true,recordedAt:true,action:true,entityKey:true,after:true,actor:{select:{user:{select:{name:true}}}}}})
  return pack(rows.map(r=>{
    const enabled=r.after && typeof r.after==="object" && "enabled" in r.after ? r.after.enabled : undefined
    return {id:String(r.id),title:r.actor?.user.name??"Unknown",category:r.action==="staff.login"?"Authentication":"Staff",
      state:r.action,date:r.recordedAt,detail:(r.action==="staff.activation" && typeof enabled==="boolean"?
        (enabled?"Activated · ":"Deactivated · "):"")+"Reference "+r.entityKey}
  }))
}
