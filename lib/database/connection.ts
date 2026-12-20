import { createHash } from "node:crypto";

// Fingerprint of the direct hostname confirmed by the owner in Neon Connect.
const developmentHost = "64d10341f82619aacaf1c0461c273289d33bff9464879c8ad447bd6edf9a0122";

export function developmentUrl(key: "DATABASE_URL" | "DIRECT_URL"): string {
  if (process.env.NODE_ENV === "production" || process.env.VERCEL_ENV === "production") {
    throw new Error("Development database access is disabled in production.");
  }
  try {
    const url = new URL(process.env[key] ?? "");
    const pooled = key === "DATABASE_URL";
    const direct = url.hostname.replace(/-pooler\./, ".");
    const fingerprint = createHash("sha256").update(direct).digest("hex");
    const params = url.searchParams;
    if (
      fingerprint !== developmentHost ||
      (pooled ? url.hostname !== direct.replace(".", "-pooler.") : url.hostname !== direct) ||
      !["postgres:", "postgresql:"].includes(url.protocol) ||
      !url.username || !url.password || url.pathname !== "/milk_shop" ||
      (url.port && url.port !== "5432") || url.hash ||
      !["require", "verify-full"].includes(params.get("sslmode") ?? "") ||
      ![null, "require"].includes(params.get("channel_binding")) ||
      Array.from(params.keys()).some(k => !["sslmode", "channel_binding"].includes(k) || params.getAll(k).length !== 1)
    ) throw new Error();
    params.set("sslmode", "verify-full");
    return url.href;
  } catch {
    throw new Error(`${key} is missing or fails the approved development endpoint and TLS checks.`);
  }
}
