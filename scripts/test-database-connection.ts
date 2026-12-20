import { existsSync, readFileSync } from "node:fs";
import { parseEnv } from "node:util";
import { developmentUrl } from "../lib/database/connection";
import { createDirectTestClient, getDatabase } from "../lib/database/client";
import { Prisma, type PrismaClient } from "../lib/generated/prisma/client";

function preflight() {
  if (process.versions.node.split(".")[0] !== "24" || !Prisma.prismaVersion.client.startsWith("7.")) {
    throw new Error("Unsupported runtime");
  }
  const root = parseEnv(readFileSync(".env", "utf8"));
  const overrides = [process.env, ...[".env.local", ".env.development", ".env.development.local"]
    .filter(path => existsSync(path)).map(path => parseEnv(readFileSync(path, "utf8")))];
  for (const key of ["DATABASE_URL", "DIRECT_URL"] as const) {
    const value = root[key];
    if (!value || overrides.some(env => key in env && env[key] !== value)) {
      throw new Error("Missing or conflicting database configuration");
    }
    process.env[key] = value;
    developmentUrl(key);
  }
  console.log(`Node ${process.version}, Prisma Client ${Prisma.prismaVersion.client}. Development endpoints and TLS validated.`);
}

async function check(db: PrismaClient) {
  try {
    const [probe] = await db.$queryRaw<{ ok: number }[]>`SELECT 1 AS ok`;
    const [database] = await db.$queryRaw<{ name: string }[]>`SELECT current_database() AS name`;
    const [server] = await db.$queryRaw<{ version: string }[]>`SELECT version()`;
    const version = /^PostgreSQL (18\.\d+)\b/.exec(server?.version)?.[1];
    if (probe?.ok !== 1 || database?.name !== "milk_shop" || !version) {
      throw new Error("Unexpected database or version");
    }
    return version;
  } finally {
    await db.$disconnect();
  }
}

async function main() {
  preflight();
  if (getDatabase() !== getDatabase()) throw new Error("Client reuse failed");
  console.log("Pooled client reuse verified.");
  for (const [label, factory] of [["Pooled", getDatabase], ["Direct", createDirectTestClient]] as const) {
    try {
      const version = await check(factory());
      console.log(`${label} SELECTs passed, expected database, PostgreSQL ${version}. Disconnected.`);
    } catch (error) {
      const code = error instanceof Error && "code" in error ? String(error.code) : "";
      const safe = /^(P\d{4}|EACCES|EPERM|ENOTFOUND|ETIMEDOUT|ECONNREFUSED|ECONNRESET)$/;
      console.error(`${label} test failed${safe.test(code) ? " (" + code + ")" : ""}.`);
      process.exitCode = 1;
    }
  }
}

main().catch(() => {
  console.error("Check Node 24, generated client, development endpoint and environment conflicts.");
  process.exitCode = 1;
});
