import NextAuth from "next-auth"
import Credentials from "next-auth/providers/credentials"
import { prisma } from "@/lib/prisma"
import bcrypt from "bcryptjs"
import { adminLoginSchema } from "@/lib/validations"

export const { handlers, signIn, signOut, auth } = NextAuth({
  providers: [
    Credentials({
      credentials: {
        email: { label: "Email", type: "email" },
        password: { label: "Password", type: "password" },
      },

      async authorize(credentials) {
        // Step 1 — Validate the input with Zod
        const result = adminLoginSchema.safeParse(credentials)
        if (!result.success) return null

        // Step 2 — Find the admin in the database
        const admin = await prisma.admin.findUnique({
          where: { email: result.data.email }
        })
        if (!admin) return null

        // Step 3 — Compare submitted password with hashed password
        const passwordMatch = await bcrypt.compare(
          result.data.password,
          admin.password
        )
        if (!passwordMatch) return null

        // Step 4 — Return admin object to create a session
        return {
          id: admin.id,
          email: admin.email,
        }
      },
    }),
  ],

  session: { strategy: "jwt" },

  pages: { signIn: "/admin" },

  secret: process.env.NEXTAUTH_SECRET,
})