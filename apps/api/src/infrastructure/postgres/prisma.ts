import "../../config/env.js";
import { PrismaPg } from "@prisma/adapter-pg";
import { PrismaClient } from "../../generated/prisma/index.js";
import { closePostgresPool, getPostgresPool } from "./pool.js";

const globalForPrisma = globalThis as unknown as { prisma?: PrismaClient };

function createPrismaClient(): PrismaClient {
  const adapter = new PrismaPg(getPostgresPool());
  return new PrismaClient({
    adapter,
    log: process.env.NODE_ENV === "development" ? ["error", "warn"] : ["error"],
  });
}

export const prisma = globalForPrisma.prisma ?? createPrismaClient();

if (process.env.NODE_ENV !== "production") {
  globalForPrisma.prisma = prisma;
}

export async function connectPostgres(): Promise<void> {
  await prisma.$connect();
}

export async function disconnectPostgres(): Promise<void> {
  await prisma.$disconnect();
  await closePostgresPool();
  globalForPrisma.prisma = undefined;
}
