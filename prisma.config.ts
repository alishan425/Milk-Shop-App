import { existsSync } from "node:fs";
import { defineConfig } from "prisma/config";
import { developmentUrl } from "./lib/database/connection";

// Generation works without secrets, including on a clean build machine.
if (existsSync(".env")) process.loadEnvFile(".env");

export default defineConfig({
  schema: "prisma/schema.prisma",
  datasource: {
    url: process.env.DIRECT_URL ? developmentUrl("DIRECT_URL") : undefined,
  },
});
