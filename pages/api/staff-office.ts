import type {NextApiRequest,NextApiResponse} from "next"
import {randomUUID} from "node:crypto"
import {localOrigin} from "../../lib/auth/auth"
import {requirePermission,AccessDenied} from "../../lib/auth/authorization"
import {SetupRejected} from "../../lib/auth/provisioning"
import {Conflict} from "../../lib/auth/staff"
import {filters,command,change,list} from "../../lib/auth/directory"

export const config={api:{bodyParser:{sizeLimit:"4kb"}}}
const limits=new Map<string,number[]>()
export default async function office(req:NextApiRequest,res:NextApiResponse){
  const requestId=randomUUID()
  res.setHeader("Cache-Control","private, no-store")
  res.setHeader("X-Request-Id",requestId)
  const fail=(status:number,error:string)=>res.status(status).json({requestId,error})
  if(process.env.NODE_ENV==="production" || process.env.VERCEL_ENV || req.headers.host!==new URL(localOrigin).host)
    return fail(404,"Unavailable")
  if(req.method!=="GET" && req.method!=="POST"){
    res.setHeader("Allow","GET, POST")
    return fail(405,"Method not allowed")
  }
  const write=req.method==="POST"
  if((write || req.headers.origin!==undefined) && req.headers.origin!==localOrigin) return fail(403,"Forbidden")
  if(write && req.headers["content-type"]?.split(";")[0]!=="application/json") return fail(415,"JSON required")
  try {
    const headers=new Headers({cookie:req.headers.cookie??""})
    const actor=await requirePermission(headers,!write && req.query.view==="audit"?"audit.view":"staff.manage")
    if(!write){
      const parsed=filters.safeParse(req.query)
      if(!parsed.success) return fail(400,"Check filters and date range")
      return res.status(200).json({requestId,...await list(parsed.data)})
    }
    const parsed=command.safeParse(req.body)
    if(!parsed.success || Object.keys(req.query).length) return fail(400,"Check the submitted fields")
    const now=Date.now()
    const recent=(limits.get(actor.userId)??[]).filter(t=>now-t<60000)
    if(recent.length>=12) return fail(429,"Wait a minute before trying again")
    limits.set(actor.userId,[...recent,now])
    const result=await change(headers,parsed.data)
    return res.status(parsed.data.op==="invite"?201:200).json({requestId,...result})
  } catch(e){
    if(e instanceof AccessDenied) return fail(e.status,e.message)
    if(e instanceof SetupRejected) return fail(400,"Invalid address")
    const code=e instanceof Error && "code" in e?e.code:""
    if(e instanceof Conflict || code==="P2034" || code==="P2002") return fail(409,"Already exists or changed. Refresh the list.")
    if(code==="P2025") return fail(404,"Staff member not found")
    console.error("Office request failed",requestId)
    return fail(503,"Unable to confirm the result. Refresh before retrying.")
  }
}
