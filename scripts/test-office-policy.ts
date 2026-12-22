import assert from "node:assert/strict"
import {filters,command} from "../lib/auth/directory"

const invalid=[
  {view:"people",page:"10000"},{view:"people",page:"1.5"},{view:"people",search:"a".repeat(81)},
  {view:"people",status:"invalid"},{view:"people",search:"%"},{view:"invites",role:"ADMIN"},
  {view:"audit",from:"2026-02-29"},{view:"audit",from:"2026-02-02",until:"2026-02-01"},
  {view:"audit",action:"payments.receive"},{view:"other"}
]
for(const query of invalid)assert.equal(filters.safeParse(query).success,false)
const writes=[
  {op:"invite",email:"invalid"},{op:"invite",email:"test@example.invalid",role:"ADMIN"},
  {op:"status",id:"some",enabled:"false"},{op:"status",id:"",enabled:true},
  {op:"reissue",id:"id",email:"other@example.invalid"},{op:"delete",id:"id"}
]
for(const input of writes)assert.equal(command.safeParse(input).success,false)
assert.equal(filters.parse({view:"audit",from:"2026-01-01",until:"2026-01-01"}).page,1)
assert.equal(command.parse({op:"invite",email:"test@example.invalid"}).op,"invite")
console.log("PASS 18 office input cases")
