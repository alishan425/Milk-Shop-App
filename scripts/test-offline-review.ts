import assert from "node:assert/strict"
import {review,payable} from "./offline-review"
const staff=new Map([["a","ADMIN"]])
const customer="home_1",day="2026-12-01",milk="majah",shift="morning",amount="50"
const delivery={customer,day,milk,shift,litres:"1.5"}
const payment={kind:"payment",customer,at:"2026-12-01T08:00:00+05:00",method:"cash",receipt:"r",amount,receiver:null}
const refund={kind:"refund",due:"6",customer,amount,admin:"a"}
const data=[{kind:"customer",active:false,house:"10"},{kind:"price",day,milk,rate:"125.5"},
  {kind:"schedule",...delivery},{kind:"attendance",...delivery,price:"1"},
  {kind:"product",name:"Cream",rate:"30"},payment,{kind:"due",customer,payment:"5",amount},refund,
  {kind:"sale",customer,day,product:"4",quantity:"2.5"},{kind:"balance",customer,day,amount:"100"}]
  .map((r,i)=>({...r,id:i?String(i):customer,path:"evidence/"+(i||customer)}))
const partial={...data[5],receiver:"a",received:"50",before:"100",change:"0"}
assert.deepEqual(review([data[0],partial],staff),[])
assert.deepEqual(review([data[0],{...partial,before:"50",received:"60",change:"10"}],staff),[])
assert.equal(review([data[0],{...partial,change:"5"}],staff)[0].issue,"tender mismatch")
assert.equal(review([data[0],{...partial,change:undefined}],staff)[0].issue,"incomplete tender evidence")
const original=JSON.stringify(data)
assert.deepEqual(review(data,staff).map(x=>x.issue),["unknown receiver","independent reconciliation required"])
assert.equal(JSON.stringify(data),original)
for(const bad of [{},{...data[0],id:""},{...data[1],day:"2026-02-30"},{...data[1],rate:"1.11111"},
  {...data[2],litres:"0"},{...data[3],litres:"2.0001"},{...data[5],at:"yesterday"},{...data[5],amount:"0.001"}])
  assert.equal(review([bad],staff)[0].issue,"invalid fields")
const issues=review([...data,...data,{...data[7],amount:"10"},{...data[8],customer:"other",product:"missing"}],staff).map(x=>x.issue)
for(const issue of ["duplicate identity","duplicate receipt","duplicate possible payment","duplicate payout","refund review","missing customer","missing product"])assert(issues.includes(issue))
for(const [n,expected] of [["125.10","125"],["125.49","125"],["125.50","126"],["337.50","338"],["999.99","1000"]])assert.equal(String(payable([n])),expected)
assert.equal(String(payable(["62.2496","62.2496"])),"124")
console.log("PASS immutable evidence, 8 malformed cases, 7 relationship/duplicate flags, 6 exact rounding cases")
