export async function staffRequest(endpoint:string, body?:object) {
  const response = await fetch("/api/staff-auth/"+endpoint,{
    cache:"no-store", redirect:"error", credentials:"same-origin",
    ...(body && {method:"POST",headers:{"Content-Type":"application/json"},body:JSON.stringify(body)}),
    signal:AbortSignal.timeout(20000),
  })
  if (response.status >= 500) throw Error("Unavailable")
  return response
}

export function notifyTabs() {
  if ("BroadcastChannel" in window) {
    const channel = new BroadcastChannel("staff-session")
    channel.postMessage("check")
    channel.close()
  }
}
