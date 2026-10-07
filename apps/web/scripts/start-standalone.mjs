import { spawn } from "node:child_process";
import {
  copyStandaloneAssets,
  getWebRoot,
  resolveStandalonePaths,
} from "./prepare-standalone.mjs";

const webRoot = getWebRoot();
const { standaloneRoot, serverEntry } = resolveStandalonePaths(webRoot);
copyStandaloneAssets(webRoot, standaloneRoot, serverEntry);

console.log("Starting Next standalone:", serverEntry);

const child = spawn(process.execPath, [serverEntry], {
  stdio: "inherit",
  cwd: standaloneRoot,
  env: process.env,
});

child.on("exit", (code, signal) => {
  if (signal) process.kill(process.pid, signal);
  process.exit(code ?? 0);
});
