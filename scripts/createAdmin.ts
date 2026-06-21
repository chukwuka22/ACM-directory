import { PrismaClient } from "@prisma/client"
import { PrismaNeon } from "@prisma/adapter-neon"
import bcrypt from "bcryptjs"
import dotenv from "dotenv"

dotenv.config()

const createAdmin = async () => {
  // ── Connect to Database ──────────────────────────────────────────────────
  const adapter = new PrismaNeon({
    connectionString: process.env.DATABASE_URL!,
  })
  const prisma = new PrismaClient({ adapter })

  // ── Admin Details ────────────────────────────────────────────────────────
  // Change these to your preferred admin email and password
  const email = "admin@church.com"
  const password = "admin123456"

  // ── Hash the Password ────────────────────────────────────────────────────
  // Never store plain text passwords.
  // bcrypt.hash takes the password and a "salt rounds" number (10 is standard).
  // Salt rounds determine how long the hashing takes — higher = more secure but slower.
  const hashedPassword = await bcrypt.hash(password, 10)

  // ── Create the Admin ─────────────────────────────────────────────────────
  const admin = await prisma.admin.upsert({
    where: { email },
    update: { password: hashedPassword },
    // upsert = update if exists, create if not
    // This means running the script twice won't create duplicate admins
    create: {
      email,
      password: hashedPassword,
    },
  })

  console.log("✅ Admin created successfully:")
  console.log(`   Email: ${admin.email}`)
  console.log(`   Password: ${password}`)
  console.log(`   ID: ${admin.id}`)

  await prisma.$disconnect()
}

createAdmin().catch(console.error)