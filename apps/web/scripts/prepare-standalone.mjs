import { cpSync, existsSync, readdirSync } from "node:fs";
import { dirname, join } from "node:path";
import { fileURLToPath } from "node:url";

export function getWebRoot(fromModuleUrl = import.meta.url) {
  const dir = dirname(fileURLToPath(fromModuleUrl));
  return dir.endsWith("scripts") ? join(dir, "..") : dir;
}

/** @returns {{ standaloneRoot: string, serverEntry: string, webRoot: string }} */
export function resolveStandalonePaths(webRoot) {
  const standaloneRoot = join(webRoot, ".next/standalone");
  const candidates = [
    join(standaloneRoot, "apps/web/server.js"),
    join(standaloneRoot, "server.js"),
  ];
  const serverEntry = candidates.find((p) => existsSync(p));
  if (!serverEntry) {
    let listing = "";
    if (existsSync(standaloneRoot)) {
      try {
        listing = readdirSync(standaloneRoot, { recursive: true })
          .slice(0, 40)
          .join("\n  ");
      } catch {
        listing = "(could not list directory)";
      }
    }
    console.error("Standalone server.js not found.");
    console.error("  webRoot:", webRoot);
    console.error("  standaloneRoot:", standaloneRoot);
    console.error("  tried:", candidates.join(", "));
    if (listing) console.error("  standalone contents (partial):\n  ", listing);
    process.exit(1);
  }

  return { standaloneRoot, serverEntry, webRoot };
}

export function copyStandaloneAssets(webRoot, standaloneRoot, serverEntry) {
  const serverDir = dirname(serverEntry);
  const staticSrc = join(webRoot, ".next/static");
  const staticDest = join(serverDir, ".next/static");
  if (existsSync(staticSrc)) {
    cpSync(staticSrc, staticDest, { recursive: true });
  }

  const publicSrc = join(webRoot, "public");
  const publicDest = join(serverDir, "public");
  if (existsSync(publicSrc)) {
    cpSync(publicSrc, publicDest, { recursive: true });
  }
}

if (process.argv[1] === fileURLToPath(import.meta.url)) {
  const webRoot = getWebRoot();
  const { standaloneRoot, serverEntry } = resolveStandalonePaths(webRoot);
  copyStandaloneAssets(webRoot, standaloneRoot, serverEntry);
  console.log("Standalone assets prepared:", serverEntry);
}
