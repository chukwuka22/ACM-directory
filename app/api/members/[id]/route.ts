import { NextRequest, NextResponse } from "next/server"
import { prisma } from "@/lib/prisma"
import { updateMemberSchema } from "@/lib/validations"
import { sendApprovalEmail } from "@/lib/email"

// ─── GET /api/members/[id] ────────────────────────────────────────────────────
// Fetches a single member by their ID.
// Example: GET /api/members/clx12abc123

export async function GET(
  request: NextRequest,
  { params }: { params: Promise<{ id: string }> }
) {
  try {
    // In Next.js App Router, params is a Promise — we must await it
    const { id } = await params

    const member = await prisma.member.findUnique({
      where: { id } // find the member whose id matches
    })

    if (!member) {
      // If no member was found, return a 404 Not Found
      return NextResponse.json(
        { error: "Member not found" },
        { status: 404 }
      )
    }

    return NextResponse.json(
      { data: member },
      { status: 200 }
    )

  } catch (error) {
    console.error("GET /api/members/[id] error:", error)
    return NextResponse.json(
      { error: "Failed to fetch member" },
      { status: 500 }
    )
  }
}

// ─── PATCH /api/members/[id] ──────────────────────────────────────────────────
// Updates a single member by their ID.
// Only the fields included in the request body will be updated.
// Example: PATCH /api/members/clx12abc123
// Body: { "status": "active" } → only updates the status field

export async function PATCH(
  request: NextRequest,
  { params }: { params: Promise<{ id: string }> }
) {
  try {
    const { id } = await params
    const body = await request.json()

    // Validate the incoming data against our update schema
    // updateMemberSchema uses .partial() so all fields are optional
    const validatedData = updateMemberSchema.safeParse(body)

    if (!validatedData.success) {
      return NextResponse.json(
        { error: "Invalid data", details: validatedData.error.flatten() },
        { status: 400 }
      )
    }

    // Check if the member exists before trying to update
    const existingMember = await prisma.member.findUnique({
      where: { id }
    })

    if (!existingMember) {
      return NextResponse.json(
        { error: "Member not found" },
        { status: 404 }
      )
    }

    // Update the member — Prisma will only update the fields provided
// Update the member — Prisma will only update the fields provided
    const updatedMember = await prisma.member.update({
      where: { id },
      data: {
        ...validatedData.data,
        // Convert empty strings to null for optional fields
        email: validatedData.data.email === ""
          ? null
          : validatedData.data.email,
        avatarUrl: validatedData.data.avatarUrl === ""
          ? null
          : validatedData.data.avatarUrl,
      }
    })

    // ── Send Approval Email ──────────────────────────────────────────────────
    // Check if status just changed from something else to "active"
    // and the member has an email address to notify.
    const justApproved =
      existingMember.status !== "active" &&
      updatedMember.status === "active"

    if (justApproved && updatedMember.email) {
      // We don't "await" this strictly for blocking the response —
      // but we do await it here so we know if it succeeded/failed in logs.
      // The try/catch inside sendApprovalEmail ensures this never crashes the request.
      await sendApprovalEmail({
        to: updatedMember.email,
        firstName: updatedMember.firstName,
      })
    }

    return NextResponse.json(
      { data: updatedMember, message: "Member updated successfully" },
      { status: 200 }
    )

  } catch (error) {
    console.error("PATCH /api/members/[id] error:", error)
    return NextResponse.json(
      { error: "Failed to update member" },
      { status: 500 }
    )
  }
}

// ─── DELETE /api/members/[id] ─────────────────────────────────────────────────
// Deletes a single member by their ID.
// Example: DELETE /api/members/clx12abc123

export async function DELETE(
  request: NextRequest,
  { params }: { params: Promise<{ id: string }> }
) {
  try {
    const { id } = await params

    // Check if the member exists before trying to delete
    const existingMember = await prisma.member.findUnique({
      where: { id }
    })

    if (!existingMember) {
      return NextResponse.json(
        { error: "Member not found" },
        { status: 404 }
      )
    }

    // Delete the member from the database
    await prisma.member.delete({
      where: { id }
    })

    return NextResponse.json(
      { message: "Member deleted successfully" },
      { status: 200 }
    )

  } catch (error) {
    console.error("DELETE /api/members/[id] error:", error)
    return NextResponse.json(
      { error: "Failed to delete member" },
      { status: 500 }
    )
  }
}