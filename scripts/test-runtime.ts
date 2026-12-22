// Import before any auth modules in the dedicated integration process.
import { randomBytes } from "node:crypto"

if (process.env.NODE_ENV==="production" || process.env.VERCEL || process.env.VERCEL_ENV) throw Error("Local tests only")
delete process.env.DATABASE_URL
delete process.env.DIRECT_URL
delete process.env.BETTER_AUTH_SECRETS
delete process.env.TEST_DATABASE_URL
delete process.env.TEST_DIRECT_URL
Object.assign(process.env,{
  NODE_ENV:"test",
  BETTER_AUTH_URL:"http://localhost:3317",
  BETTER_AUTH_SECRET:randomBytes(48).toString("hex"),
})
