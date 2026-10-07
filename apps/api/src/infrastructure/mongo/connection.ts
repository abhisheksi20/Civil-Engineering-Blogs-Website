/** Reserved for future MongoDB-backed domains. Core API data uses PostgreSQL + Prisma. */

export async function connectMongo(): Promise<void> {
  throw new Error(
    "MongoDB is not connected. Set MONGODB_URI and implement connectMongo when a Mongo domain is added.",
  );
}

export async function disconnectMongo(): Promise<void> {
  // no-op until Mongo is wired
}
