import "./server-runtime"
import { randomUUID } from "node:crypto"
import { betterAuth } from "better-auth"
import { APIError } from "better-auth/api"
import { prismaAdapter } from "@better-auth/prisma-adapter"
import { getDatabase } from "../database/client"
import type { PrismaClient } from "../generated/prisma/client"

export type RecoveryDelivery = (email: string, link: string) => Promise<void>
export const basePath = "/api/staff-auth"
export const localOrigin = process.env.NODE_ENV === "test" ? "http://localhost:3317" : "http://localhost:3000"

export function createStaffAuth(db: PrismaClient, origin: string, secret: string, deliver?: RecoveryDelivery) {
  if (origin !== localOrigin || secret.trim().length < 32) throw new Error("Invalid local auth configuration")
  const secure = process.env.NODE_ENV === "production" || origin.startsWith("https://")
  return betterAuth({
    baseURL: origin,
    basePath,
    secret,
    trustedOrigins: [origin],
    database: prismaAdapter(db, { provider: "postgresql" }),
    emailAndPassword: {
      enabled: true,
      disableSignUp: true,
      minPasswordLength: 12,
      resetPasswordTokenExpiresIn: 900,
      sendResetPassword: deliver
        ? async ({user, token}) => deliver(user.email, origin + "/staff/reset#" + token)
        : undefined,
      revokeSessionsOnPasswordReset: true,
    },
    verification: { storeIdentifier: "hashed" },
    session: {
      expiresIn: 3600,
      disableSessionRefresh: true,
      cookieCache: { enabled: false },
    },
    advanced: {
      cookiePrefix: "milk-staff",
      useSecureCookies: secure,
      defaultCookieAttributes: { httpOnly: true, sameSite: "lax", secure, path: "/" },
      ipAddress: { ipAddressHeaders: ["x-staff-peer"] },
    },
    rateLimit: {
      enabled: true,
      storage: "memory",
      window: 60,
      max: 100,
      customRules: {
        "/sign-in/email": { window: 60, max: 5 },
        "/request-password-reset": { window: 60, max: 5 },
        "/reset-password": { window: 60, max: 5 },
      },
    },
    logger: { disabled: true },
    databaseHooks: {
      session: {
        create: {
          async before(session) {
            const staff = await db.staff.findUnique({
              where: { userId: session.userId }, select: { enabled: true },
            })
            if (!staff?.enabled) throw new APIError("UNAUTHORIZED", { message: "Invalid credentials" })
          },
          async after(session) {
            await db.auditLog.create({ data: {
              actorId: session.userId, action: "staff.login", entity: "Staff",
              entityKey: session.userId, operationId: randomUUID(),
            } })
          },
        },
      },
    },
  })
}

export type StaffAuth = ReturnType<typeof createStaffAuth>
let instance: StaffAuth | undefined

// Keep existing Firebase pages usable before local staff auth is configured.
export function getStaffAuth() {
  return instance ??= createStaffAuth(getDatabase(), process.env.BETTER_AUTH_URL ?? "", process.env.BETTER_AUTH_SECRET ?? "")
}
