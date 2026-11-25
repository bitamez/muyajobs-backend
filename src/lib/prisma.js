import "dotenv/config";
import { readFileSync } from "node:fs";
import { PrismaClient } from "../generated/prisma/client.ts";
import { PrismaPg } from "@prisma/adapter-pg";

if (!process.env.DATABASE_URL) {
  throw new Error("DATABASE_URL is not configured.");
}

// Prevent connection-string SSL parameters from overriding explicit TLS settings.
const databaseUrl = new URL(process.env.DATABASE_URL);
databaseUrl.searchParams.delete("sslmode");
databaseUrl.searchParams.delete("sslrootcert");

// Load the trusted Supabase CA certificate.
const caCertificate = readFileSync(
  new URL("../../prisma/prod-ca-2021.crt", import.meta.url),
  "utf8"
);

const globalForPrisma = globalThis;

const adapter = new PrismaPg({
  connectionString: databaseUrl.toString(),
  ssl: {
    ca: caCertificate,
    rejectUnauthorized: true,
  },
  connectionTimeoutMillis: 15000,
});

export const prisma =
  globalForPrisma.muyaPrisma ??
  new PrismaClient({
    adapter,
    log:
      process.env.NODE_ENV === "development"
        ? ["warn", "error"]
        : ["error"],
  });

if (process.env.NODE_ENV !== "production") {
  globalForPrisma.muyaPrisma = prisma;
}

export async function connectDatabase() {
  await prisma.$connect();
  await prisma.$queryRaw`SELECT 1`;
  console.log("Muya Jobs PostgreSQL connected successfully.");
}

export async function disconnectDatabase() {
  await prisma.$disconnect();
}
