import { spawn } from "node:child_process";
import { relative } from "node:path";
import {
  copyStandaloneAssets,
  getWebRoot,
  resolveStandalonePaths,
} from "./prepare-standalone.mjs";

const webRoot = getWebRoot();
const { standaloneRoot, serverEntry } = resolveStandalonePaths(webRoot);
copyStandaloneAssets(webRoot, standaloneRoot, serverEntry);

const serverRel = relative(standaloneRoot, serverEntry).replace(/\\/g, "/");

const hostname = process.env.HOSTNAME ?? "0.0.0.0";
const port = process.env.PORT ?? "3000";
console.log(
  `Starting Next standalone (${serverRel}) on ${hostname}:${port}`,
);

const child = spawn(process.execPath, [serverRel], {
  stdio: "inherit",
  cwd: standaloneRoot,
  env: { ...process.env, HOSTNAME: hostname, PORT: String(port) },
});

child.on("exit", (code, signal) => {
  if (signal) process.kill(process.pid, signal);
  process.exit(code ?? 0);
});
