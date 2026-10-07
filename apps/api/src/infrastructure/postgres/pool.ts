import { Pool } from "pg";
import { env } from "../../config/env.js";

type PoolGlobal = {
  pool?: Pool;
};

const globalForPool = globalThis as unknown as PoolGlobal;

export function getPostgresPool(): Pool {
  if (!globalForPool.pool) {
    globalForPool.pool = new Pool({
      connectionString: env.databaseUrl,
      max: env.DATABASE_POOL_MAX,
    });
  }
  return globalForPool.pool;
}

export async function closePostgresPool(): Promise<void> {
  if (!globalForPool.pool) return;
  await globalForPool.pool.end();
  globalForPool.pool = undefined;
}
