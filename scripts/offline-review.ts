import {z} from "zod"

// Normalized evidence envelope only. No importer, database or file access.
const id=z.string().trim().min(1).max(200).regex(/^[^/]+$/)
const day=z.iso.date()
const decimal=(digits:number,scale:number)=>z.string().regex(new RegExp("^(0|[1-9][0-9]{0,"+(digits-scale-1)+"})([.][0-9]{1,"+scale+"})?$"))
const money=decimal(18,2)
const positive=(v:string)=>/[1-9]/.test(v)
const litres=decimal(12,3)
const rate=decimal(18,4).refine(positive)
const customer={customer:id}
const delivery={...customer,day,shift:z.enum(["morning","evening"]),milk:z.enum(["majah","goka"])}
const record=z.discriminatedUnion("kind",[
  z.object({kind:z.literal("customer"),active:z.boolean(),house:id}),
  z.object({kind:z.literal("schedule"),...delivery,litres:litres.refine(positive)}),
  z.object({kind:z.literal("price"),day,milk:delivery.milk,rate}),
  z.object({kind:z.literal("attendance"),...delivery,litres,price:id}),
  z.object({kind:z.literal("product"),name:id,rate}),
  z.object({kind:z.literal("sale"),...customer,day,product:id,quantity:decimal(18,6).refine(positive)}),
  z.object({kind:z.literal("payment"),...customer,amount:money.refine(positive),receipt:id,method:id,
    at:z.iso.datetime({offset:true}),receiver:id.nullable(),received:money.optional(),change:money.optional(),before:money.optional()}),
  z.object({kind:z.literal("balance"),...customer,amount:money,day}),
  z.object({kind:z.literal("due"),...customer,amount:money.refine(positive),payment:id}),
  z.object({kind:z.literal("refund"),...customer,amount:money.refine(positive),due:id,admin:id})
])
const row=z.intersection(z.object({id,path:z.string().regex(/^([^/]+\/[^/]+)(\/[^/]+\/[^/]+)*$/)}),record)
const units=(s:string,scale:number)=>{
  const [whole,fraction=""]=s.split(".")
  return BigInt(whole+fraction.padEnd(scale,"0"))
}
export function payable(lines:string[]){
  const sum=lines.reduce((n,s)=>n+units(decimal(36,10).parse(s),10),BigInt(0))
  return (sum+BigInt("5000000000"))/BigInt("10000000000")
}

export function review(evidence:readonly unknown[],staff:ReadonlyMap<string,string>){
  const flags:{index:number;issue:string}[]=[]
  const flag=(index:number,issue:string)=>flags.push({index,issue})
  const seen=new Set<string>()
  const rows=evidence.flatMap((raw,index)=>{
    const parsed=row.safeParse(raw)
    if(!parsed.success){flag(index,"invalid fields");return []}
    const r=parsed.data
    if(!r.path.endsWith("/"+r.id))flag(index,"path mismatch")
    for(const key of [r.path,r.kind+":"+r.id]){
      if(seen.has(key))flag(index,"duplicate identity")
      seen.add(key)
    }
    return [{r,index}]
  })
  const find=(kind:string,key:string)=>rows.find(x=>x.r.kind===kind&&x.r.id===key)?.r
  for(const {r,index} of rows){
    const unique=(key:unknown[])=>{
      const k=JSON.stringify(key)
      if(seen.has(k))flag(index,"duplicate "+key[0])
      seen.add(k)
    }
    if("customer" in r && !find("customer",r.customer))flag(index,"missing customer")
    if(r.kind==="attendance"||r.kind==="schedule")unique([r.kind,r.customer,r.day,r.shift,r.milk])
    if(r.kind==="price")unique(["price",r.day,r.milk])
    if(r.kind==="attendance"){
      const price=find("price",r.price)
      if(price?.kind!=="price"||price.day>r.day||price.milk!==r.milk||
        rows.some(({r:p})=>p.kind==="price"&&p.milk===r.milk&&p.day<=r.day&&p.day>price.day))flag(index,"price review")
    }
    if(r.kind==="sale"&&!find("product",r.product))flag(index,"missing product")
    if(r.kind==="payment"){
      unique(["receipt",r.receipt])
      unique(["possible payment",r.customer,Date.parse(r.at),String(units(r.amount,2)),r.method])
      if(r.received!==undefined || r.change!==undefined || r.before!==undefined){
        if(!r.received || !r.change || !r.before)flag(index,"incomplete tender evidence")
        else{
          const cash=units(r.received,2),debt=units(r.before,2),applied=units(r.amount,2)
          if(applied!==(cash<debt?cash:debt)||cash-applied!==units(r.change,2))flag(index,"tender mismatch")
        }
      }
      if(!r.receiver||!staff.has(r.receiver))flag(index,"unknown receiver")
    }
    if(r.kind==="due"){
      const payment=find("payment",r.payment)
      if(payment?.kind!=="payment"||payment.customer!==r.customer||units(payment.amount,2)<units(r.amount,2))flag(index,"payment review")
    }
    if(r.kind==="refund"){
      unique(["payout",r.due])
      const due=find("due",r.due)
      if(due?.kind!=="due"||due.customer!==r.customer||units(due.amount,2)!==units(r.amount,2)||staff.get(r.admin)!=="ADMIN")flag(index,"refund review")
    }
    if(r.kind==="balance")flag(index,"independent reconciliation required")
  }
  return flags
}
