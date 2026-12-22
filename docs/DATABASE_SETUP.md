# Database setup · Phase 5A

Firebase still serves the legacy application. Development PostgreSQL has a real administrator and the initial migration. Never bootstrap again, reset or run fixtures there. See [testing setup](TESTING_ENVIRONMENT.md) and [safeguards](TESTING_SAFEGUARDS.md). Production stays separate. The ordinary Prisma configuration points to development, never use it to baseline testing.

## Windows and VS Code

Use the repository root in a PowerShell terminal. The ignored portable distribution on this machine
keeps the system Node installation intact. In **each new terminal** activate it for that process:

```powershell
$version = (Get-Content .nvmrc -Raw).Trim()
$nodeDir = Join-Path $PWD ".tools\node-v$version-win-x64"
if (!(Test-Path "$nodeDir\node.exe")) { throw "Install the pinned portable Node first" }
$env:Path = "$nodeDir;$env:Path"
node -v
npm.cmd -v
npm.cmd version --json | ConvertFrom-Json | Select-Object node,npm
```

Expect Node v24.24.0 LTS. Closing the terminal restores the inherited PATH. No administrator
installation is needed. The .nvmrc file pins a patch. The package engines range selects major 24.

On a fresh Windows x64 machine download the [official ZIP and checksums](https://nodejs.org/dist/v24.24.0/).
Verify the ZIP before extracting. Run these commands once, then activate as above.

```powershell
New-Item -ItemType Directory -Path .tools -ErrorAction Stop
$zip = "node-v24.24.0-win-x64.zip"
curl.exe -fsS "https://nodejs.org/dist/v24.24.0/$zip" -o ".tools\$zip"
if ((Get-FileHash ".tools\$zip" -Algorithm SHA256).Hash -ne "97cde0e6f2bfc44422cdb37ea507ca06f257b8bd70852ee532d44684e46561fc") { throw "Checksum mismatch" }
Expand-Archive -LiteralPath ".tools\$zip" -DestinationPath .tools
```

## Install and check

Use `npm.cmd ci` in a **fresh checkout** with the reviewed lockfile, including dev dependencies.
It runs the postinstall generator. The project pins prisma, @prisma/client and @prisma/adapter-pg
to stable 7.10.1, pg and @types/pg to 8.23.1, tsx to 4.23.16 and server-only to 0.0.1.
Keep the Prisma trio aligned. Do not use an unqualified latest tag or bypass peer checks.
Node 24 loads the CLI .env natively. No extra dotenv dependency is needed.

```powershell
npm.cmd run db:validate
npm.cmd run db:generate
node node_modules/typescript/bin/tsc --noEmit --incremental false
npm.cmd run db:test
```

Validation checks schema syntax. Generation writes local TypeScript under lib/generated/prisma
and does not change database tables. Keep this directory ignored and regenerate after schema or
dependency changes. Use the local CLI from the lockfile. The generator specifies CommonJS to
preserve the existing package format and TypeScript bundler configuration.

## Development connections

Use only the approved development branch of milk-shop-management in AWS US East 1, database
milk_shop, PostgreSQL 18. Store DATABASE_URL (Neon pooler) and DIRECT_URL (direct endpoint)
in the ignored root .env. Never use NEXT_PUBLIC_ names or print URLs, raw errors or environment dumps.

- prisma.config.ts reads DIRECT_URL for CLI schema operations. Local generation needs no connection.
- lib/database/connection.ts checks the owner-confirmed direct hostname fingerprint, the pooler
  suffix, database name, protocol, port and TLS parameters. It enforces verify-full in memory.
  Production access is blocked. Reconfirm a changed endpoint in the development Connect panel.
- lib/database/client.ts uses PrismaPg with pg and a lazy PrismaClient cached on globalThis.
  Each Node runtime has its own pool of at most three connections. Reuse getDatabase() across
  requests. Do not disconnect after each request. The direct test client has a pool limit of one.
- scripts/test-database-connection.ts checks both endpoints before connecting and rejects conflicting
  environment overrides. It tests SELECT 1, current_database() and version() through each Prisma
  client, then disconnects in finally. The standalone tests retain the react-server condition. The Pages API uses
  a Node runtime guard in lib/auth/server-runtime.ts. No credentials are required in a command line.

## Troubleshooting and deployment

If PowerShell blocks npm.ps1, use npm.cmd. If Node 26 appears, reactivate the terminal before
installing. Stop a running development server before replacing locked generated files. For missing
client imports, run db:generate. For preflight errors check shell, .env.local and development overrides
privately. For timeouts check development compute, DNS and outbound PostgreSQL access. Resolve
certificate trust issues without disabling TLS verification.

Vercel supports Node 24.x and manages the patch version. Use Node functions, include build-time
dev dependencies and ensure postinstall runs, or run db:generate explicitly before the build.
Keep DIRECT_URL out of the build environment when only generating. Never share production secrets
with previews. Future deployment requires a separately approved environment guard, connection
budget across concurrent instances, build tests, least-privilege database roles and recovery tests.

[Better Auth's Prisma adapter](https://better-auth.com/docs/adapters/prisma) documents Prisma 7
with PostgreSQL. Adapter 1.7.31 declares Prisma 7 support. Future work must verify model naming,
database sessions, account provisioning, password reset, revocation, active staff checks and RBAC.
Recreate the 1–5 identities with setup links and preserve UID mappings. Never import passwords or
hashes. Follow BUSINESS_RULES.md and reconcile history before any business cutover.

References: [Node release](https://nodejs.org/en/blog/release/v24.24.0),
[Prisma requirements](https://www.prisma.io/docs/orm/v7/reference/system-requirements),
[generator](https://www.prisma.io/docs/orm/v7/prisma-schema/overview/generators),
[CLI config](https://www.prisma.io/docs/orm/v7/reference/prisma-config-reference),
[Vercel Node versions](https://vercel.com/docs/functions/runtimes/node-js/node-js-versions).
