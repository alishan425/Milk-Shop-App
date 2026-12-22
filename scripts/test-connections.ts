import { createHash } from "node:crypto"
import { readFileSync } from "node:fs"
import { parseEnv } from "node:util"

// Direct hostname SHA-256 from the owner's independent testing Connect panel.
const approvedHost: string = "a38a5c2aca35b83b420b77dbb50236473ba47321ffd4a4d7ea27d3f4c7fead98"
const developmentHost = "64d10341f82619aacaf1c0461c273289d33bff9464879c8ad447bd6edf9a0122"
type Inputs = { TEST_DIRECT_URL?:string; TEST_DATABASE_URL?:string }

export function validatePair(input: Inputs, expected: string) {
  try {
    const parse = (raw?:string) => {
      if (!raw || /[\s\\#]/.test(raw)) throw Error()
      const url=new URL(raw)
      const query=url.searchParams
      if (!["postgres:","postgresql:"].includes(url.protocol) || !url.username || !url.password ||
          url.pathname!=="/milk_shop" || (url.port && url.port!=="5432") ||
          !["require","verify-full"].includes(query.get("sslmode")??"") ||
          ![null,"require"].includes(query.get("channel_binding")) ||
          [...query.keys()].some(k=>!["sslmode","channel_binding"].includes(k)||query.getAll(k).length!==1)) throw Error()
      url.searchParams.set("sslmode","verify-full")
      return url
    }
    const direct=parse(input.TEST_DIRECT_URL)
    const pool=parse(input.TEST_DATABASE_URL)
    const hash=createHash("sha256").update(direct.hostname).digest("hex")
    if (!/^ep-[a-z0-9-]+\.[a-z0-9.-]+\.neon\.tech$/.test(direct.hostname) ||
        direct.hostname.includes("-pooler.") || pool.hostname!==direct.hostname.replace(".","-pooler.") ||
        direct.username!==pool.username || hash===developmentHost || hash!==expected) throw Error()
    return Object.freeze({direct:direct.href, pool:pool.href})
  } catch {
    throw Error("Test configuration refused. Check pin, endpoint pair, database, role and TLS.")
  }
}

export function testConnections() {
  if (process.env.NODE_ENV==="production" || process.env.VERCEL || process.env.VERCEL_ENV ||
      process.env.NODE_TLS_REJECT_UNAUTHORIZED==="0" ||
      Object.keys(process.env).some(k=>/^PG|^NEON_(?:PROJECT|BRANCH|ENDPOINT)/i.test(k))) {
    throw Error("Unsafe test process environment")
  }
  // Read only this dedicated local file. Never resolve development variables or expand references.
  let entries: Record<string,string|undefined>
  try {
    const raw=readFileSync(".env.test.local","utf8").replace(/^\uFEFF/,"")
    entries=parseEnv(raw)
    for (const key of ["TEST_DATABASE_URL","TEST_DIRECT_URL"]) {
      if (raw.split(/\r?\n/).filter(line=>line.trim().startsWith(key+"=")).length!==1) throw Error()
    }
    if (Object.keys(entries).length!==2 || Object.values(entries).some(value=>value?.includes("$"+"{"))) throw Error()
  } catch { throw Error("A dedicated .env.test.local with exactly two TEST entries is required") }
  return validatePair(entries,approvedHost)
}
