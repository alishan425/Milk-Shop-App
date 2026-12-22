import Link from "next/link"
import { useEffect, useRef, useState, type FormEvent } from "react"
import { notifyTabs, staffRequest } from "./service"
import { Brand } from "./Dashboard"
import css from "./staff.module.css"

const screens = {
  login:["Staff sign in","Use your work email to access your dashboard.","Sign in","sign-in/email"],
  forgot:["Forgot password?","Enter your work email to request a secure link.","Request link","request-password-reset"],
  invite:["Accept invitation","Enter the email address your administrator invited.","Set up account","redeem-invitation"],
  reset:["Reset password","Choose a new password for your staff account.","Reset password","reset-password"],
}
export type Mode = keyof typeof screens
const invalid = "This link may be invalid, expired, revoked or already used. Request a new link."
const failure = "Unable to connect. Check your connection and try again."

function Password({confirm,login}:{confirm?:boolean;login:boolean}) {
  const [visible,toggle]=useState(false)
  const id=confirm?"confirmation":"password"
  return <div>
    <label htmlFor={id}>{confirm?"Confirm password":login?"Password":"New password"}</label>
    <div className={css.password}>
      <input id={id} name={id} type={visible?"text":"password"} required
        minLength={login?1:12} maxLength={128} autoComplete={login?"current-password":"new-password"}/>
      <button type="button" aria-label={(visible?"Hide ":"Show ")+id} onClick={()=>toggle(!visible)}>
        {visible?"Hide":"Show"}</button>
    </div>
  </div>
}

export function AuthForm({mode}:{mode:Mode}) {
  const [title,hint,label,endpoint]=screens[mode]
  const setup=mode==="invite" || mode==="reset"
  const token=useRef("")
  const [ready,setReady]=useState(false)
  const [error,setError]=useState("")
  const [done,setDone]=useState("")
  const [busy,setBusy]=useState(false)
  useEffect(()=>{
    if (location.hash) {
      token.current=location.hash.slice(1)
      history.replaceState(history.state,"",location.pathname)
    }
    if (setup && !(mode==="invite"?/^[\w-]{43}$/:/^[\w-]{24}$/).test(token.current)) {
      setError(invalid)
      return
    }
    setReady(true)
  },[setup,mode])
  async function submit(event:FormEvent<HTMLFormElement>) {
    event.preventDefault()
    if (busy || !ready) return
    const data=new FormData(event.currentTarget)
    const email=String(data.get("email")).trim()
    const password=String(data.get("password"))
    if (setup && !password.trim()) return setError("Choose a password with non-space characters.")
    if (setup && password!==data.get("confirmation")) return setError("Passwords do not match.")
    setBusy(true)
    setError("")
    try {
      const body=mode==="forgot"?{email}:mode==="login"?{email,password}:
        mode==="invite"?{email,password,token:token.current,name:data.get("name")}:
          {newPassword:password,token:token.current}
      const response=await staffRequest(endpoint,body)
      if (response.status===429) return setError("Too many attempts. Please wait a minute.")
      if (!response.ok) return setError(setup?invalid:"Unable to sign in. Check your email and password.")
      token.current=""
      if (mode==="login") {
        notifyTabs()
        location.replace("/staff/dashboard")
        return
      }
      if (mode==="reset") notifyTabs()
      setDone(mode==="forgot"?"If the address is eligible, check your inbox for a reset link.":
        mode==="invite"?"Account ready. Sign in with your new password.":"Password updated. Sign in again.")
    } catch {
      setError(mode==="forgot"?"Recovery is unavailable. Check your connection or contact your administrator.":failure)
    } finally {setBusy(false)}
  }
  return <main className={css.center}>
    <section className={css.card}>
      <Brand/>
      <h1>{title}</h1>
      {done ? <p role="status">{done}</p>:<>
        <p>{hint}</p>
        {ready && <form method="post" onSubmit={submit}>
          <fieldset disabled={busy}>
            {mode==="invite" && <label>Full name<input name="name" required maxLength={100} autoComplete="name"/></label>}
            {mode!=="reset" && <label>Email address<input name="email" required type="email" maxLength={254}
              autoComplete="username" placeholder="name@company.com"/></label>}
            {mode!=="forgot" && <Password login={mode==="login"}/>}
            {setup && <><small>Use 12 to 128 characters.</small><Password login={false} confirm/></>}
            {mode==="login" && <Link prefetch={false} href="/staff/forgot">Forgot password?</Link>}
            <button className={css.primary} type="submit">{busy?"Please wait…":label}</button>
          </fieldset>
        </form>}
        {error && <p role="alert">{error}</p>}
      </>}
      {mode!=="login" && <Link prefetch={false} href="/staff/login">Back to sign in</Link>}
    </section>
  </main>
}
