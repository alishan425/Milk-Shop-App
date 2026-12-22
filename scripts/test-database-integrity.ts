import { requireDisposableDatabase } from "./test-target-policy"
// Development only. Both connections always roll back, even on assertion failure.
import assert from "node:assert/strict"
import { randomUUID } from "node:crypto"
import { Client } from "pg"
import { developmentUrl } from "../lib/database/connection"

const prefix = "integrity-" + randomUUID()
const id = (suffix: string) => prefix + suffix
const customer = id("customer")
const staff = id("staff")
const audit = "-" + BigInt("0x" + prefix.slice(-12)).toString()
const results: string[][] = []

async function main() {
  requireDisposableDatabase()
  process.loadEnvFile(".env")
  assert(process.env.NODE_TLS_REJECT_UNAUTHORIZED !== "0")
  const direct = developmentUrl("DIRECT_URL")
  const pool = developmentUrl("DATABASE_URL")
  assert.equal(new URL(direct).hostname, new URL(pool).hostname.replace("-pooler.", "."))
  const client = () => new Client({ connectionString: direct, connectionTimeoutMillis: 15000, query_timeout: 20000 })
  const db = client()
  const other = client()
  const query = (sql: string, args: unknown[] = []) => db.query(sql, args)
  const record = (code: string, desc: string, expected: string, actual: string) => {
    results.push([code, desc, expected, actual, expected === actual ? "PASS" : "FAIL"])
  }
  async function check(code: string, desc: string, sql: string, args: unknown[] = [], expected = "accepted") {
    await query("SAVEPOINT one_case")
    let actual = "accepted"
    try {
      const r = await query(sql, args)
      if (expected !== "accepted") await query("ROLLBACK TO one_case")
      else if (r.rowCount !== 1 || r.rows[0]?.ok === false) actual = "assertion failed"
    } catch (error) {
      await query("ROLLBACK TO one_case")
      const e = error as {code?: string, constraint?: string}
      actual = expected === e.code ? expected : [e.code, e.constraint].filter(Boolean).join(" ")
    }
    await query("RELEASE one_case")
    record(code, desc, expected, actual)
  }
  const customerSQL = 'INSERT INTO "Customer" (id,name,contact,block,"houseNo","updatedAt") VALUES ($1,\'Synthetic\',\'00123\',\'Test\',\'01\',now())'
  const paySQL = `INSERT INTO "Payment" (id,"customerId","receiptNo","requestKey",method,received,applied,change,"balanceBefore","balanceAfter",day,"paidAt")
    VALUES ($1,$2,$3,$4,$5,$6,$7,$8,$9,$10,'2026-01-01',now())`
  const pay = (key: string, values = ["7000","5000","2000","5000","0"], receipt = key, request = key, method = "CASH") =>
    [id(key), customer, id("r"+receipt), id("k"+request), method, ...values]
  const tables = ["Customer","MilkPrice","Attendance","MilkSchedule","Payment","PaymentReversal","RefundDue","Sale","AdditionalItem","user","Staff","Refund","AuditLog","SaleLine"]
  const count = async () => {
    const refs: Record<string,string> = { Staff:"userId", Refund:"dueId", AuditLog:"operationId", SaleLine:"saleId" }
    const sql = tables.map(t => `SELECT 1 FROM public."${t}" WHERE "${refs[t] ?? "id"}" LIKE $1`).join(" UNION ALL ")
    return (await query(sql, [prefix+"%"])).rowCount
  }
  try {
    for (const c of [db, other]) {
      await c.connect()
      await c.query("BEGIN")
      await c.query("SET LOCAL search_path = public")
      const r = await c.query(`SELECT current_database()='milk_shop' AND current_setting('server_version_num')::int BETWEEN 180000 AND 189999
        AND EXISTS (SELECT FROM "_prisma_migrations" WHERE migration_name='20261221133059_initial_schema' AND finished_at IS NOT NULL AND rolled_back_at IS NULL) AS ok`)
      assert(r.rows[0].ok)
    }
    assert.equal(await count(), 0)
    await check("C01","Create synthetic customer",customerSQL,[customer])
    await check("C02","Contact retains leading zeros",'SELECT contact=\'00123\' AS ok FROM "Customer" WHERE id=$1',[customer])
    const priceSQL = 'INSERT INTO "MilkPrice" (id,"effectiveOn",revision,majah,goka) VALUES ($1,\'2026-01-01\',1,225,200)'
    await check("C03","Publish tariff",priceSQL,[id("price")])
    await check("C04","Duplicate tariff revision",priceSQL,[id("repeat")],"23505 MilkPrice_effectiveOn_revision_key")
    const slot = `INSERT INTO "Attendance" (id,"customerId",day,shift,milk,delivered,rate,charge,"priceId","updatedAt")
      VALUES ($1,$2,'2026-01-01',$3,$4,$5,$6,$7,$8,now()) RETURNING charge=$7 AND delivered=$5 AS ok`
    const delivery = (key:string, qty:string, amount:string, shift="MORNING", milk="MAJAH", owner=customer) =>
      [id(key),owner,shift,milk,qty,milk==="MAJAH"?"225":"200",amount,id("price")]
    await check("C05","Morning Majah 1.5 litres",slot,delivery("a","1.5","337.50"))
    await check("C06","Evening Goka 0.5 litres",slot,delivery("b","0.5","100","EVENING","GOKA"))
    await check("C07","Duplicate slot",slot,delivery("c","1.5","337.50"),"23505 Attendance_customerId_day_shift_milk_key")
    await check("C08","Negative milk",slot,delivery("d","-1","0","EVENING"),"23514")
    await check("C09","Charged absence",slot,delivery("e","0","1","EVENING"),"23514 Attendance_charge_check")
    await check("C10","Zero delivery and charge",slot,delivery("f","0","0","EVENING"))
    await check("C11","Missing customer",slot,delivery("g","1","225","MORNING","MAJAH",id("missing")),"23503 Attendance_customerId_fkey")
    await check("C12","Inactive status",'UPDATE "Customer" SET "isActive"=false WHERE id=$1 RETURNING NOT "isActive" AS ok',[customer])
    await check("C13","History retained",'SELECT count(*)=3 AS ok FROM "Attendance" WHERE "customerId"=$1',[customer])
    await check("C14","Reactivate",'UPDATE "Customer" SET "isActive"=true WHERE id=$1 RETURNING "isActive" AS ok',[customer])
    await check("C15","Restrict synthetic customer deletion",'DELETE FROM "Customer" WHERE id=$1',[customer],"23001 Attendance_customerId_fkey")
    await check("C16","Invalid schedule interval",`INSERT INTO "MilkSchedule" (id,"customerId",shift,milk,litres,"startsOn","endsBefore")
      VALUES ($1,$2,'MORNING','MAJAH',2.5,'2026-01-02','2026-01-01')`,[id("plan"),customer],"23514 MilkSchedule_period_check")

    await check("P01","Excess cash 7000 applied 5000 change 2000",paySQL,pay("paid"))
    await check("P02","Partial payment",paySQL,pay("part",["100","100","0","500","400"]))
    await check("P03","Full settlement",paySQL,pay("full",["400","400","0","400","0"]))
    await check("P04","Duplicate receipt",paySQL,pay("dup",undefined,"paid"),"23505 Payment_receiptNo_key")
    await check("P05","Duplicate request",paySQL,pay("retry",undefined,"retry","paid"),"23505 Payment_requestKey_key")
    await check("P06","Negative applied",paySQL,pay("neg",["-1","-1","0","0","1"]),"23514 Payment_applied_check")
    await check("P07","Tender arithmetic",paySQL,pay("sum",["7000","5000","1","5000","0"]),"23514 Payment_tender_check")
    await check("P08","Card with change",paySQL,pay("card",undefined,"card","card","CARD"),"23514 Payment_tender_check")
    await check("P09","Incorrect ending balance",paySQL,pay("balance",["100","100","0","500","300"]),"23514 Payment_balances_check")
    await check("P10","Negative change",paySQL,pay("change",["10","11","-1","11","0"]),"23514 Payment_tender_check")
    await query('INSERT INTO "user" (id,name,email,"updatedAt") VALUES ($1,$2,$3,now())',[staff,"Synthetic",prefix+"@example.invalid"])
    await query(`INSERT INTO "Staff" ("userId",role,"updatedAt") VALUES ($1,'EMPLOYEE',now())`,[staff])
    const reversal = `INSERT INTO "PaymentReversal" (id,amount,reason,"requestKey",day,"paymentId","actorId")
      VALUES ($1,$2,'synthetic duplicate',$1,'2026-01-01',$3,$4)`
    await check("P11","Reversal relationship",reversal,[id("rev"),"10",id("part"),staff])
    await check("P12","Missing payment",reversal,[id("orphan"),"10",id("missing"),staff],"23503 PaymentReversal_paymentId_fkey")
    await check("P13","Zero reversal",reversal,[id("zero"),"0",id("part"),staff],"23514 PaymentReversal_amount_check")
    await query(`INSERT INTO "AuditLog" (id,action,entity,"entityKey","operationId",reason,"actorId")
      VALUES ($1,'correction','Customer',$2,$3,'synthetic',$4)`,[audit,customer,id("op"),staff])
    await check("R01","Refund obligation",`INSERT INTO "RefundDue" (id,"customerId","correctionId",amount) VALUES ($1,$2,$3,240)`,[id("due"),customer,audit])
    const refund = `INSERT INTO "Refund" ("dueId",amount,reason,"requestKey","actorId",day) VALUES ($1,$2,'synthetic',$3,$4,'2026-01-01')`
    const payout = (amount:string) => [id("due"),amount,id(randomUUID()),staff]
    // A disabled employee FK is deliberately sufficient at the DB layer. No login or admin account.
    await check("R02","Partial payout",refund,payout("100"),"23503 Refund_dueId_amount_fkey")
    await check("R03","Oversized payout",refund,payout("241"),"23503 Refund_dueId_amount_fkey")
    await check("R04","Invalid zero payout",refund,payout("0"),"23514 Refund_amount_check")
    await check("R05","Full payout",refund,payout("240"))
    await check("R06","Duplicate payout",refund,payout("240"),"23505")
    await check("D01","Seven-place milk charge",`INSERT INTO "Attendance" (id,"customerId",day,shift,milk,delivered,rate,charge,"updatedAt")
      VALUES ($1,$2,'2025-12-31','MORNING','GOKA',0.123,200.0001,24.6000123,now()) RETURNING charge=24.6000123 AS ok`,[id("precision"),customer])
    await query('INSERT INTO "Sale" (id,day,"requestKey","customerId") VALUES ($1,current_date,$1,$2)',[id("sale"),customer])
    await check("D02","Ten-place sale charge",`INSERT INTO "SaleLine" ("saleId",position,"itemName",kind,quantity,rate,charge)
      VALUES ($1,1,'Synthetic','WEIGHT',0.123456,200.0001,24.6912123456) RETURNING charge=24.6912123456 AS ok`,[id("sale")])
    for (const [i, [input, expected]] of [["125.10","125"],["125.49","125"],["125.50","126"],["337.50","338"],["999.99","1000"]].entries()) {
      const r = await query("SELECT round($1::numeric,0)::text AS value",[input])
      record("D0"+(i+3),"Whole PKR "+input,expected,r.rows[0].value)
    }
    await check("D08","Aggregate before rounding","SELECT round(sum(x))=124 AS ok FROM (VALUES (62.2496::numeric),(62.2496)) v(x)")
    await other.query(customerSQL,[id("other")])
    await other.query("SET LOCAL lock_timeout = '1500ms'")
    await other.query("SAVEPOINT racing")
    const contender = pay("race",undefined,"race","paid")
    contender[1] = id("other")
    let race = "accepted"
    try { await other.query(paySQL, contender) }
    catch (e) { race = (e as {code:string}).code }
    await other.query("ROLLBACK TO racing")
    record("T01","Concurrent same request waits on unique key","55P03",race)
    await query("ROLLBACK")
    await other.query(paySQL,contender)
    await other.query("ROLLBACK")
    record("T02","Retry after first writer rollback","accepted","accepted")
    record("T03","Synthetic rows after both rollbacks","0",String(await count()))
  } finally {
    for (const c of [db,other]) {
      await c.query("ROLLBACK").catch(()=>{})
      await c.end().catch(()=>{})
    }
    for (const row of results) console.log(row.join(" | "))
  }
  assert(results.every(r => r[4] === "PASS"))
}

main().catch((err) => {
  console.error("Integrity run stopped", String(err.code ?? err.name).replace(/[^A-Za-z0-9_]/g,""))
  process.exitCode = 1
})
