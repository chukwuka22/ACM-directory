import { NextRequest, NextResponse } from "next/server"
import { prisma } from "@/lib/prisma"
import { createMemberSchema } from "@/lib/validations"

// ─── GET /api/members ──────────────────────────────────────────────────────────
// Returns all members from the database.
// Supports optional query parameters for filtering:
//   ?status=active        → only return active members
//   ?department=Choir     → only return members in the Choir
//   ?search=John          → search by name

export async function GET(request: NextRequest) {
  try {
    // Extract query parameters from the URL
    // For example: /api/members?status=active&department=Choir
    const { searchParams } = new URL(request.url)
    const status = searchParams.get("status")         // "active" | "inactive" | "pending" | null
    const department = searchParams.get("department") // "Choir" | "Ushering" | null
    const search = searchParams.get("search")         // "John" | null

    // Build the filter object dynamically.
    // We only add a filter if the query parameter was actually provided.
    // "where" is Prisma's way of filtering — like a SQL WHERE clause.
    const where: Record<string, unknown> = {}

    if (status) {
      where.status = status
      // Adds: WHERE status = 'active'
    }

    if (department) {
      where.department = department
      // Adds: WHERE department = 'Choir'
    }

    if (search) {
  where.OR = [
    {
      firstName: {
        contains: search,
        mode: "insensitive"
      }
    },
    {
      lastName: {
        contains: search,
        mode: "insensitive"
      }
    }
  ]
}

    // Fetch members from the database using Prisma
    const members = await prisma.member.findMany({
      where,                          // apply the filters built above
      orderBy: { joinedAt: "desc" },  // newest members first
    })

    // Return the members as JSON with a 200 OK status
    return NextResponse.json(
      { data: members, message: "Members fetched successfully" },
      { status: 200 }
    )

  } catch (error) {
    // If anything goes wrong, return a 500 error
    console.error("GET /api/members error:", error)
    return NextResponse.json(
      { error: "Failed to fetch members" },
      { status: 500 }
    )
  }
}

// ─── POST /api/members ─────────────────────────────────────────────────────────
// Creates a new member in the database.
// The request body must match the createMemberSchema from lib/validations.ts

export async function POST(request: NextRequest) {
  try {
    // Parse the request body — this is the data sent from the registration form
    const body = await request.json()

    // Validate the data using our Zod schema from lib/validations.ts
    // If any field is invalid, Zod will throw an error with clear messages
    const validatedData = createMemberSchema.safeParse(body)

    if (!validatedData.success) {
      // safeParse returns { success: false, error: ... } if validation fails
      // We return the Zod error messages so the frontend can show them to the user
      return NextResponse.json(
        { error: "Invalid data", details: validatedData.error.flatten() },
        { status: 400 } // 400 Bad Request
      )
    }

    // Check if a member with this phone number already exists
    // We don't want duplicate phone numbers in the directory
    const existingMember = await prisma.member.findFirst({
      where: { phoneNumber: validatedData.data.phoneNumber }
    })

    if (existingMember) {
      return NextResponse.json(
        { error: "A member with this phone number already exists" },
        { status: 409 } // 409 Conflict
      )
    }

    // Create the new member in the database
    // status defaults to "pending" — admin must approve before member appears in directory
    const member = await prisma.member.create({
      data: {
        firstName: validatedData.data.firstName,
        lastName: validatedData.data.lastName,
        email: validatedData.data.email || null,
        phoneNumber: validatedData.data.phoneNumber,
        department: validatedData.data.department,
        role: validatedData.data.role,
        address: validatedData.data.address,
        lat: validatedData.data.lat,
        lng: validatedData.data.lng,
        avatarUrl: validatedData.data.avatarUrl || null,
      }
    })

    // Return the newly created member with a 201 Created status
    return NextResponse.json(
      { data: member, message: "Member registered successfully" },
      { status: 201 }
    )
} catch (error) {
    console.error("POST /api/members error:", error)
    return NextResponse.json(
      { error: error instanceof Error ? error.message : "Failed to register member" },
      { status: 500 }
    )
  }
}