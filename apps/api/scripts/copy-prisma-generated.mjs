import { cpSync, existsSync } from "node:fs";
import { dirname, join } from "node:path";
import { fileURLToPath } from "node:url";

const root = join(dirname(fileURLToPath(import.meta.url)), "..");
const src = join(root, "src", "generated");
const dest = join(root, "dist", "generated");

if (!existsSync(src)) {
  console.error("Missing src/generated — run prisma generate first.");
  process.exit(1);
}

cpSync(src, dest, { recursive: true });
