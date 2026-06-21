import { PrismaClient } from "@prisma/client"
import { PrismaNeon } from "@prisma/adapter-neon"

// ─── Create Prisma Client ──────────────────────────────────────────────────────
// This function creates a new PrismaClient instance using the Neon adapter.
// The Neon adapter connects Prisma to your Neon PostgreSQL database.

const createPrismaClient = () => {
  const adapter = new PrismaNeon({
    connectionString: process.env.DATABASE_URL!,
    // The "!" tells TypeScript we are sure DATABASE_URL exists.
    // If it doesn't exist at runtime, the app will throw a clear error.
  })

  return new PrismaClient({ adapter })
}

// ─── Global Singleton Pattern ─────────────────────────────────────────────────
// In development, Next.js reloads modules frequently (hot reload).
// Without this pattern, each reload would create a NEW database connection,
// eventually exhausting Neon's connection limit.
//
// This pattern stores the Prisma instance on the "globalThis" object,
// which persists across hot reloads in development.
// In production, a fresh instance is always created once.

const globalForPrisma = globalThis as unknown as {
  prisma: ReturnType<typeof createPrismaClient> | undefined
}

export const prisma =
  globalForPrisma.prisma ?? createPrismaClient()
  // If a Prisma instance already exists on globalThis, use it.
  // Otherwise create a new one.

if (process.env.NODE_ENV !== "production") {
  globalForPrisma.prisma = prisma
  // In development only, save the instance to globalThis
  // so the next hot reload reuses it instead of creating a new one.
}