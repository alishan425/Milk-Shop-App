import {useEffect,useRef,useState} from "react"
import css from "./staff.module.css"

type Row={id:string;title:string;category:string;detail?:string;date?:string;state:string}
type Pending={label:string;target:string;body:Record<string,unknown>}
const endpoint="/api/staff-office"
const date=new Intl.DateTimeFormat("en-GB",{timeZone:"Asia/Karachi",dateStyle:"medium",timeStyle:"short"})

export function Office({audit}:{audit:boolean}){
  const [view,setView]=useState(audit?"audit":"people")
  const [filters,setFilters]=useState("")
  const [page,setPage]=useState(1)
  const [refresh,setRefresh]=useState(0)
  const [result,setResult]=useState<{items:Row[];more:boolean}>()
  const [error,setError]=useState("")
  const [message,setMessage]=useState("")
  const [busy,setBusy]=useState(false)
  const [pending,setPending]=useState<Pending>()
  const dialog=useRef<HTMLDialogElement>(null)
  const lock=useRef(false)
  const invite=useRef<HTMLFormElement>(null)
  const query=endpoint+"?view="+view+"&page="+page+"&"+filters
  useEffect(()=>{
    const controller=new AbortController()
    setResult(undefined)
    setError("")
    // Cancel a superseded render before it starts a private request.
    const timer=setTimeout(async()=>{
      try{
        const response=await fetch(query,{cache:"no-store",signal:controller.signal})
        const data=await response.json()
        if(controller.signal.aborted)return
        if(!response.ok)setError(data.error||"Unable to load records")
        else setResult(data)
      }catch{if(!controller.signal.aborted)setError("Connection interrupted. Retry to load records.")}
    },0)
    return ()=>{clearTimeout(timer);controller.abort()}
  },[query,refresh])
  function ask(label:string,target:string,body:Pending["body"]){
    setPending({label,target,body})
    dialog.current?.showModal()
  }
  async function confirm(){
    if(lock.current||!pending)return
    lock.current=true
    setBusy(true)
    setMessage("")
    setError("")
    try{
      const res=await fetch(endpoint,{method:"POST",headers:{"Content-Type":"application/json"},
        body:JSON.stringify(pending.body),signal:AbortSignal.timeout(30000)})
      const data=await res.json()
      if(!res.ok){setError(data.error||"Request declined");return}
      invite.current?.reset()
      setMessage(data.delivery?"Invitation saved. Email delivery is unavailable.":"Change saved.")
      setRefresh(n=>n+1)
    }catch{setError("Result unknown. Refresh before trying again.")}
    finally{lock.current=false;setBusy(false);dialog.current?.close()}
  }
  return <section className={css.office}>
    {!audit && <>
      <div>{["people","invites"].map(v=><button key={v} aria-pressed={view===v} onClick={()=>{
        setView(v);setPage(1);setFilters("");setMessage("")
      }}>{v==="people"?"Staff list":"Invitations"}</button>)}</div>
      {view==="invites" && <form ref={invite} onSubmit={e=>{
        e.preventDefault()
        const email=String(new FormData(e.currentTarget).get("email")).trim()
        ask("Invite employee",email,{op:"invite",email})
      }}>
        <label>Employee email<input type="email" name="email" maxLength={254} required/></label>
        <button>Invite employee</button><small>Setup expires in 30 minutes. No email will be sent.</small>
      </form>}
    </>}
    <form key={view} onSubmit={e=>{
      e.preventDefault()
      const params=new URLSearchParams()
      new FormData(e.currentTarget).forEach((v,k)=>{if(v)params.set(k,String(v))})
      setFilters(params.toString());setPage(1);setRefresh(n=>n+1)
    }}>
      <label>{audit?"Staff name or email":"Search"}<input type="search" name="search" maxLength={80}/></label>
      {view==="people" && <label>Status<select name="status"><option value="all">All</option>
        <option value="active">Active</option><option value="inactive">Inactive</option></select></label>}
      {audit && <>
        <label>Action<select name="action"><option value="">All actions</option>
          {["login","bootstrap","invite","reissue","revoke","redeem","activation"].map(a=>
            <option key={a} value={"staff."+a}>{a}</option>)}</select></label>
        <label>From<input type="date" name="from"/></label><label>Through<input type="date" name="until"/></label>
      </>}
      <button>Apply filters</button>
    </form>
    {view!=="people" && <small>Times in Asia/Karachi</small>}
    {error && <div role="alert">{error} <button onClick={()=>setRefresh(n=>n+1)}>Refresh</button></div>}
    <div role="status">{message || (!result&&!error?"Loading…":"")}</div>
    {result && <>
      {!result.items.length && <p>No matching records.</p>}
      {result.items.map(r=><article key={r.id}>
        <div><strong>{r.title}</strong><small>{r.detail}</small></div>
        <div>{r.category}<small>{r.date && date.format(new Date(r.date))}</small></div>
        <span>{r.state}</span>
        {view==="people" && r.category==="EMPLOYEE" && <button onClick={()=>ask(
          r.state==="Active"?"Deactivate":"Reactivate",r.detail!,{op:"status",id:r.id,enabled:r.state!=="Active"})}>
          {r.state==="Active"?"Deactivate":"Reactivate"}</button>}
        {view==="invites" && <div><button onClick={()=>ask("Reissue",r.title,{op:"reissue",id:r.id})}>Reissue</button>
          <button onClick={()=>ask("Revoke",r.title,{op:"revoke",id:r.id})}>Revoke</button></div>}
      </article>)}
      <footer><button disabled={page===1} onClick={()=>setPage(page-1)}>Previous</button> Page {page}{" "}
        <button disabled={!result.more} onClick={()=>setPage(page+1)}>Next</button></footer>
    </>}
    <dialog ref={dialog} aria-labelledby="office-confirm" onCancel={e=>{if(busy)e.preventDefault()}}>
      <h2 id="office-confirm">{pending?.label}?</h2><p>{pending?.target}</p>
      {pending?.label==="Deactivate" && <p>All sessions will end. History will remain available.</p>}
      {pending?.label==="Reissue" && <p>The previous link will stop working. No email will be sent.</p>}
      <button disabled={busy} onClick={()=>dialog.current?.close()}>Cancel</button>
      <button disabled={busy} onClick={confirm}>{busy?"Saving…":"Confirm"}</button>
    </dialog>
  </section>
}
