import { useEffect, useState } from "react"
import type { Workspace } from "../../pages/staff/[[...screen]]"
import { notifyTabs, staffRequest } from "./service"

export function useSession({expiresAt,role,userId}:Workspace) {
  const [warning,setWarning] = useState(false)
  const [busy,setBusy] = useState(false)
  const [error,setError] = useState("")
  useEffect(()=>{
    let pending = false
    const leave = () => location.replace("/staff/login")
    const tick = () => {
      const remaining = expiresAt-Date.now()
      if (remaining<=0) leave()
      else setWarning(remaining<=300000)
    }
    async function verify() {
      tick()
      if (pending) return
      pending=true
      try {
        const response = await staffRequest("get-session")
        if (response.status===401) return leave()
        if (!response.ok) throw Error()
        const data = await response.json()
        if (data.staff?.userId!==userId || data.staff.role!==role || data.expiresAt!==expiresAt)
          location.reload()
        setError("")
      } catch { setError("Session check interrupted. Check your connection.") }
      finally {pending=false}
    }
    tick()
    const clock=setInterval(tick,1000)
    const poll=setInterval(verify,30000)
    const channel = "BroadcastChannel" in window ? new BroadcastChannel("staff-session") : null
    channel?.addEventListener("message",verify)
    window.addEventListener("pageshow",verify)
    window.addEventListener("focus",verify)
    return ()=>{
      clearInterval(clock)
      clearInterval(poll)
      channel?.close()
      window.removeEventListener("pageshow",verify)
      window.removeEventListener("focus",verify)
    }
  },[expiresAt,role,userId])
  async function logout() {
    setBusy(true)
    try {
      const response=await staffRequest("sign-out",{})
      if (!response.ok) throw Error()
      notifyTabs()
      location.replace("/staff/login")
    } catch {
      setBusy(false)
      setError("Sign out failed. Please retry.")
    }
  }
  return {warning,error,busy,logout}
}
