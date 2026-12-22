import {Office} from "./Office"
import Link from "next/link"
import Router from "next/router"
import { useEffect, useState } from "react"
import type { Workspace } from "../../pages/staff/[[...screen]]"
import { useSession } from "./useSession"
import css from "./staff.module.css"

export function Brand() {
  return <div className={css.brand}>
    <svg width="44" height="44" viewBox="0 0 44 44" fill="none" aria-hidden="true">
      <rect width="44" height="44" rx="13" fill="#086b71"/>
      <path d="M22 6C19 12 11 20 11 26a11 11 0 0 0 22 0C33 20 25 12 22 6" fill="white"/>
      <path d="M16 26q0 5 5 6" stroke="#139795" strokeWidth="3" strokeLinecap="round"/>
    </svg><span>Milk Shop<small>Management System</small></span>
  </div>
}
export function Dashboard({workspace:w}:{workspace:Workspace}) {
  const [open,setOpen]=useState(false)
  const [moving,setMoving]=useState(false)
  useEffect(()=>{
    const start=()=>setMoving(true)
    const done=()=>{setMoving(false);setOpen(false)}
    Router.events.on("routeChangeStart",start)
    Router.events.on("routeChangeComplete",done)
    Router.events.on("routeChangeError",done)
    return ()=>{
      Router.events.off("routeChangeStart",start)
      Router.events.off("routeChangeComplete",done)
      Router.events.off("routeChangeError",done)
    }
  },[])
  const {warning,error,busy,logout}=useSession(w)
  return <div className={css.dashboard}>
    <aside><Brand/>
      <button className={css.menu} aria-expanded={open} onClick={()=>setOpen(!open)}>Menu</button>
      <nav className={open ? css.open : undefined}>
        <Link prefetch={false} href="/staff/dashboard">Dashboard</Link>
        {w.links.map(([key,label])=><Link prefetch={false} key={key} aria-current={label===w.title?"page":undefined}
          href={"/staff/dashboard/"+key}>{label}</Link>)}
      </nav>
    </aside>
    <main>
      <header><div>{w.name}<small>{w.role==="ADMIN"?"Administrator":"Employee"}</small></div>
        <button onClick={logout} disabled={busy}>Sign out</button></header>
      {warning && <p role="alert">Your session ends in five minutes or less. Save your work now.</p>}
      {error && <p role="alert">{error}</p>}
      <small role="status">{moving?"Opening page…":"Development preview"}</small>
      <h1>{w.title}</h1>
      {w.denied ? <p>Your role does not allow this action.</p> :
        w.title==="Staff management" || w.title==="Audit history" ? <Office key={w.userId+w.title} audit={w.title==="Audit history"}/> :
        <><p>Preview only. Business records are disconnected.</p>
          {w.title==="Dashboard" && <section className={css.tiles}>
            {w.links.map(([key,label])=><Link prefetch={false} key={key} href={"/staff/dashboard/"+key}>{label} ↗</Link>)}
          </section>}</>}
    </main>
  </div>
}
