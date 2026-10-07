import { cpSync, existsSync } from "node:fs";
import { dirname, join } from "node:path";
import { fileURLToPath } from "node:url";
import { spawn } from "node:child_process";

const webRoot = join(dirname(fileURLToPath(import.meta.url)), "..");
const standaloneRoot = join(webRoot, ".next/standalone");
const serverEntry = join(standaloneRoot, "apps/web/server.js");

if (!existsSync(serverEntry)) {
  console.error(
    "Standalone server missing. Run `pnpm --filter @civblogs/web build` first.",
  );
  process.exit(1);
}

const staticSrc = join(webRoot, ".next/static");
const staticDest = join(standaloneRoot, "apps/web/.next/static");
if (existsSync(staticSrc)) {
  cpSync(staticSrc, staticDest, { recursive: true });
}

const publicSrc = join(webRoot, "public");
const publicDest = join(standaloneRoot, "apps/web/public");
if (existsSync(publicSrc)) {
  cpSync(publicSrc, publicDest, { recursive: true });
}

const child = spawn(process.execPath, [serverEntry], {
  stdio: "inherit",
  cwd: standaloneRoot,
  env: process.env,
});

child.on("exit", (code, signal) => {
  if (signal) process.kill(process.pid, signal);
  process.exit(code ?? 0);
});
