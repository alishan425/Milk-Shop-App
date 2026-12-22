import Head from "next/head"
import type { GetServerSideProps } from "next"
import { permits, type Permission, type Principal } from "../../lib/auth/permissions"
import { AuthForm, type Mode } from "../../components/staff/AuthForm"
import { Dashboard } from "../../components/staff/Dashboard"
import css from "../../components/staff/staff.module.css"

const localOrigin = "http://localhost:3000"
const labels: Record<Permission,string> = {
  "attendance.today":"Today's attendance", "customers.add":"Add customer",
  "payments.receive":"Receive payment", "receipts.print":"Print receipt", "sales.record":"Record sale",
  "customers.edit":"Edit customer", "customers.activation":"Customer status",
  "attendance.history":"Attendance history", "prices.update":"Milk prices",
  "refunds.issue":"Issue refund", "reports.individual":"View or print customer statement", "reports.batch":"Batch reports",
  "products.manage":"Manage products", "products.prices":"Product prices",
  "sales.correct":"Correct sale", "payments.correct":"Correct payment",
  "collections.view":"Today's Collections", "billing.finalize":"Finalize monthly accounts",
  "revenue.view":"Revenue", "staff.manage":"Staff management", "audit.view":"Audit history",
}
export type Workspace = Principal & {
  name:string; expiresAt:number; title:string; denied:boolean; links:[string,string][]
}
type Props = { mode:Mode } | { workspace:Workspace } | { unavailable:true }
export const getServerSideProps: GetServerSideProps<Props> = async ({req,res,params}) => {
  res.setHeader("Cache-Control","private, no-store")
  res.setHeader("Referrer-Policy","no-referrer")
  res.setHeader("X-Frame-Options","DENY")
  if (process.env.NODE_ENV !== "development" || process.env.VERCEL_ENV ||
      req.headers.host !== new URL(localOrigin).host) return {notFound:true}
  const path = (params?.screen as string[] ?? []).join("/")
  if (path === "login" || path === "invite" || path === "forgot" || path === "reset")
    return {props:{mode:path}}
  if (path && path !== "dashboard" && !path.startsWith("dashboard/")) return {notFound:true}
  try {
    // Pages SSR uses the same local session endpoint as the browser. Never forward other cookies.
    const cookie = req.headers.cookie?.split(/;\s*/).find(item=>item.startsWith("milk-staff.session_token="))
    const response = cookie && await fetch(localOrigin+"/api/staff-auth/get-session", {
      headers:{cookie}, redirect:"error", cache:"no-store", signal:AbortSignal.timeout(20000),
    })
    if (response && response.status!==401 && !response.ok) throw Error()
    const session = response && response.ok ? await response.json() : null
    const actor = session?.staff
    if (!actor || !(session.expiresAt>Date.now())) return {redirect:{destination:"/staff/login", permanent:false}}
    const links = Object.entries(labels).filter(([action])=>permits(actor.role,action))
    const action = path.slice("dashboard/".length)
    const denied = !!action && !permits(actor.role,action)
    if (denied) res.statusCode = 403
    return {props:{workspace:{...actor,name:session.name,expiresAt:session.expiresAt,
      links,title:denied ? "Access denied" : links.find(([key])=>key===action)?.[1] ?? "Dashboard",denied}}}
  } catch {
    res.statusCode = 503
    return {props:{unavailable:true}}
  }
}

export default function StaffPage(props:Props) {
  return <div className={css.shell}>
    <Head><title>Staff portal | Milk Shop Management System</title>
      <meta name="robots" content="noindex,nofollow"/><meta name="referrer" content="no-referrer"/></Head>
    {"mode" in props ? <AuthForm key={props.mode} mode={props.mode}/> :
      "workspace" in props ? <Dashboard workspace={props.workspace}/> :
      <p role="alert">Unable to verify your session. Please retry.</p>}
  </div>
}
