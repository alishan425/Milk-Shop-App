import { requireDisposableDatabase } from "./test-target-policy"
import { spawn } from "node:child_process"
import { randomBytes } from "node:crypto"
import { cpSync, mkdirSync, mkdtempSync, readFileSync, writeFileSync } from "node:fs"
import { getDatabase } from "../lib/database/client"
import { createStaffAuth, localOrigin } from "../lib/auth/auth"
import { inviteStaff } from "../lib/auth/staff"

const minimal = () => Object.fromEntries(Object.entries(process.env).filter(([k]) =>
  /^(PATH|PATHEXT|SYSTEMROOT|WINDIR|TEMP|TMP|USERPROFILE|LOCALAPPDATA|APPDATA|PROGRAMFILES.*|PROGRAMDATA|COMSPEC|SYSTEMDRIVE)$/i.test(k)))

export function isolate() {
  mkdirSync(".tools",{recursive:true})
  const dir=mkdtempSync(".tools/staff-next-")
  for(const path of ["pages/staff","components/staff","lib/auth/permissions.ts","pages/_document.tsx","styles/globals.css","tsconfig.json","package.json","postcss.config.mjs"]) {
    if (path.includes("/")) mkdirSync(dir+"/"+path.slice(0,path.lastIndexOf("/")),{recursive:true})
    cpSync(path,dir+"/"+path,{recursive:true})
  }
  const page=dir+"/pages/staff/[[...screen]].tsx"
  writeFileSync(page,readFileSync(page,"utf8").replaceAll("localhost:3000","localhost:3317"))
  writeFileSync(dir+"/pages/_app.tsx",`import "../styles/globals.css"
import type {AppProps} from "next/app"
export default function App({Component,pageProps}:AppProps){return <Component {...pageProps}/>}`)
  writeFileSync(dir+"/next.config.js","module.exports={devIndicators:false,reactStrictMode:true}")
  return dir
}

export async function runPreview(users:{email:string;password:string;id:string}[],headers:Headers,
  address:(suffix:string)=>string,check:(label:string,value:unknown)=>void,attach:(port:number)=>void) {
  requireDisposableDatabase()
  const db=getDatabase()
  const dir=isolate()
  const app=spawn(process.execPath,["-e",`
    const next=require("next")({dev:true,dir:process.argv[1],hostname:"localhost",port:3317})
    next.prepare().then(()=>{
      const server=require("http").createServer(next.getRequestHandler())
      server.listen(0,"127.0.0.1",()=>process.send(server.address().port))
    })
  `,dir],{windowsHide:true,stdio:["ignore","ignore","pipe","ipc"],timeout:480000,
    env:{...minimal(),NEXT_TELEMETRY_DISABLED:"1",NODE_ENV:"development"}})
  app.stderr?.on("data",chunk=>{
    const category=String(chunk).match(/MODULE_NOT_FOUND|ERR_REQUIRE_ESM|TypeError|SyntaxError|ReferenceError|PrismaClientInitializationError|Cannot find module|server-only|ECONNREFUSED|P[12]\d{3}/)
    if(category) console.log("Server diagnostic",category[0])
  })
  try {
    await new Promise<void>((resolve,reject)=>{
      app.once("message",port=>{
        if(typeof port!=="number" || port===3000 || port===3317) return reject(Error("Invalid preview port"))
        attach(port)
        resolve()
      })
      app.once("error",reject)
      app.once("exit",()=>reject(Error("Next stopped")))
    })
    check("isolated Next server",true)
    const issue=async (email:string)=>({email,...await inviteStaff(headers,email,"EMPLOYEE")})
    const valid=await issue(address("invitation"))
    const expired=await issue(address("race"))
    const revoked=await issue(address("signup"))
    await db.invitation.update({where:{id:expired.id},data:{
      createdAt:new Date(Date.now()-7200000),expiresAt:new Date(Date.now()-3600000),
    }})
    await db.invitation.update({where:{id:revoked.id},data:{revokedAt:new Date()}})
    let reset=""
    const auth=createStaffAuth(db,localOrigin,process.env.BETTER_AUTH_SECRET!,async (email,link)=>{
      if(email===users[1].email) reset=link.split("#")[1]
    })
    const request=(email:string)=>auth.api.requestPasswordReset({body:{email}})
    const known=await request(users[1].email)
    const unknown=await request(address("unknown"))
    check("recovery capture and generic responses",reset.length===24 && JSON.stringify(known)===JSON.stringify(unknown))
    const child=spawn("python",["scripts/staff-browser.py"],{windowsHide:true,env:{...minimal(),NODE_ENV:"development"},
      stdio:["pipe","inherit","ignore"],timeout:360000})
    child.stdin.on("error",()=>{})
    child.stdin.end(JSON.stringify({users,reset,new:randomBytes(24).toString("hex"),invites:[valid,valid,expired,revoked]}))
    const code=await new Promise(resolve=>{child.once("close",resolve);child.once("error",()=>resolve(1))})
    check("Chrome staff frontend",code===0)
    check("reset consumed",await db.verification.count({where:{value:users[1].id}})===0)
  } finally {
    app.kill()
  }
}
