import path from "node:path";
import type { NextConfig } from "next";

/** Render native Node: set SKIP_STANDALONE=1 and use `next start` (see docs/deployment-render.md). */
const useStandalone = process.env.SKIP_STANDALONE !== "1";

const nextConfig: NextConfig = {
  ...(useStandalone ? { output: "standalone" as const } : {}),
  outputFileTracingRoot: path.join(__dirname, "../.."),
  transpilePackages: ["@civblogs/shared"],
  images: {
    remotePatterns: [
      { protocol: "https", hostname: "res.cloudinary.com" },
    ],
  },
};

export default nextConfig;
