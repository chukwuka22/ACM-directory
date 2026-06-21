import { NextRequest, NextResponse } from "next/server"
import { prisma } from "@/lib/prisma"

// ─── POST /api/verify ─────────────────────────────────────────────────────────
// Checks if a phone number belongs to an active member.
// Used to gate access to the directory page.

export async function POST(request: NextRequest) {
  try {
    const { phoneNumber } = await request.json()

    if (!phoneNumber) {
      return NextResponse.json(
        { error: "Phone number is required" },
        { status: 400 }
      )
    }

    // Look up the member by phone number
    const member = await prisma.member.findFirst({
      where: { phoneNumber },
      select: {
        id: true,
        firstName: true,
        lastName: true,
        status: true,
      },
    })

    // Phone number not found in database
    if (!member) {
      return NextResponse.json(
        {
          verified: false,
          reason: "not_found",
          message: "This phone number is not registered. Please register first."
        },
        { status: 200 }
      )
    }

    // Member found but still pending approval
    if (member.status === "pending") {
      return NextResponse.json(
        {
          verified: false,
          reason: "pending",
          message: `Hi ${member.firstName}, your registration is still pending admin approval. Please check back later.`
        },
        { status: 200 }
      )
    }

    // Member found but inactive
    if (member.status === "inactive") {
      return NextResponse.json(
        {
          verified: false,
          reason: "inactive",
          message: "Your account has been deactivated. Please contact the admin."
        },
        { status: 200 }
      )
    }

    // Member is active — grant access
    return NextResponse.json(
      {
        verified: true,
        reason: "active",
        message: `Welcome back, ${member.firstName}!`,
        member: {
          id: member.id,
          firstName: member.firstName,
          lastName: member.lastName,
        }
      },
      { status: 200 }
    )

  } catch (error) {
    console.error("POST /api/verify error:", error)
    return NextResponse.json(
      { error: "Verification failed" },
      { status: 500 }
    )
  }
}