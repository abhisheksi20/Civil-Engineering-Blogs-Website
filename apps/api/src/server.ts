import { env } from "./config/env.js";
import { connectPostgres } from "./infrastructure/postgres/prisma.js";
import { buildApp } from "./app.js";

async function main() {
  await connectPostgres();
  const app = await buildApp();

  try {
    await app.listen({ port: env.PORT, host: env.HOST });
    app.log.info(`API listening on ${env.API_ORIGIN}`);
  } catch (error) {
    app.log.error(error);
    process.exit(1);
  }
}

main();
