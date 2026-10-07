import { existsSync } from "node:fs";
import { join } from "node:path";
import {
  copyStandaloneAssets,
  getWebRoot,
  resolveStandalonePaths,
} from "./prepare-standalone.mjs";

if (process.env.SKIP_STANDALONE === "1") {
  process.exit(0);
}

const webRoot = getWebRoot(import.meta.url);
const standaloneRoot = join(webRoot, ".next/standalone");
if (!existsSync(standaloneRoot)) {
  console.error("Standalone output expected but .next/standalone is missing.");
  process.exit(1);
}

const { standaloneRoot: root, serverEntry } = resolveStandalonePaths(webRoot);
copyStandaloneAssets(webRoot, root, serverEntry);
console.log("Standalone assets prepared:", serverEntry);
