import { useCallback, useEffect, useRef, useState } from "react"
import type { Workspace } from "../../pages/staff/[[...screen]]"
import { notifyTabs, staffRequest } from "./service"

export function useSession({expiresAt,role,userId}:Workspace) {
  const [warning,setWarning] = useState(false)
  const [busy,setBusy] = useState(false)
  const [error,setError] = useState("")
  const leaving = useRef(false)
  const leave = useCallback(()=>{
    if (leaving.current) return
    leaving.current = true
    location.replace("/staff/login")
  },[])
  useEffect(()=>{
    let pending = false
    let queued = false
    let disposed = false
    const tick = () => {
      const remaining = expiresAt-Date.now()
      if (remaining<=0) leave()
      else setWarning(remaining<=300000)
    }
    async function verify() {
      tick()
      if (disposed || leaving.current) return
      if (pending) { queued=true; return }
      pending=true
      try {
        const response = await staffRequest("get-session")
        if (disposed || leaving.current) return
        if (response.status===401) return leave()
        if (!response.ok) throw Error()
        const data = await response.json()
        if (data.staff?.userId!==userId || data.staff.role!==role || data.expiresAt!==expiresAt)
          location.reload()
        setError("")
      } catch { setError("Session check interrupted. Check your connection.") }
      finally {
        pending=false
        if (queued && !disposed) {
          queued=false
          void verify()
        }
      }
    }
    tick()
    const clock=setInterval(tick,1000)
    const poll=setInterval(verify,30000)
    const channel = "BroadcastChannel" in window ? new BroadcastChannel("staff-session") : null
    channel?.addEventListener("message",verify)
    // Coalesce focus events from the same turn only. Keep logout broadcasts independent.
    let scheduled=false
    const focus=()=>{
      if(scheduled)return
      scheduled=true
      queueMicrotask(()=>{
        scheduled=false
        if(!disposed)void verify()
      })
    }
    window.addEventListener("pageshow",verify)
    window.addEventListener("focus",focus)
    return ()=>{
      disposed=true
      clearInterval(clock)
      clearInterval(poll)
      channel?.close()
      window.removeEventListener("pageshow",verify)
      window.removeEventListener("focus",focus)
    }
  },[expiresAt,role,userId,leave])
  async function logout() {
    setBusy(true)
    try {
      const response=await staffRequest("sign-out",{})
      if (!response.ok) throw Error()
      notifyTabs()
      leave()
    } catch {
      setBusy(false)
      setError("Sign out failed. Please retry.")
    }
  }
  return {warning,error,busy,logout}
}
