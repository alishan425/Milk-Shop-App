import "../auth/server-runtime";
import { PrismaPg } from "@prisma/adapter-pg";
import { PrismaClient } from "../generated/prisma/client";
import { developmentUrl } from "./connection";

function createClient(key: "DATABASE_URL" | "DIRECT_URL") {
  return createPrismaClient(developmentUrl(key), key === "DIRECT_URL");
}

// Callers must validate the endpoint before constructing the adapter.
export function createPrismaClient(connectionString: string, direct: boolean) {
  // The adapter owns this pool and closes it on $disconnect().
  const adapter = new PrismaPg({
    connectionString,
    enableChannelBinding: true,
    max: direct ? 1 : 3,
    connectionTimeoutMillis: 15_000,
    idleTimeoutMillis: 10_000,
    query_timeout: 15_000,
  }, {
    onPoolError: () => console.error("Idle PostgreSQL connection failed."),
  });
  return new PrismaClient({ adapter, errorFormat: "minimal" });
}

const cache = globalThis as typeof globalThis & { milkShopPrisma?: PrismaClient };

export function getDatabase(): PrismaClient {
  return (cache.milkShopPrisma ??= createClient("DATABASE_URL"));
}

// One dedicated client for the local diagnostic process only.
export function createDirectTestClient(): PrismaClient {
  return createClient("DIRECT_URL");
}
