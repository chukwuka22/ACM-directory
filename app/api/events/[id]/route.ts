import { NextRequest, NextResponse } from "next/server"
import { prisma } from "@/lib/prisma"

// ─── DELETE /api/events/[id] ──────────────────────────────────────────────────
// Deletes a single event by ID — only admins should call this

export async function DELETE(
  request: NextRequest,
  { params }: { params: Promise<{ id: string }> }
) {
  try {
    const { id } = await params

    const existingEvent = await prisma.event.findUnique({
      where: { id }
    })

    if (!existingEvent) {
      return NextResponse.json(
        { error: "Event not found" },
        { status: 404 }
      )
    }

    await prisma.event.delete({ where: { id } })

    return NextResponse.json(
      { message: "Event deleted successfully" },
      { status: 200 }
    )
  } catch (error) {
    console.error("DELETE /api/events/[id] error:", error)
    return NextResponse.json(
      { error: "Failed to delete event" },
      { status: 500 }
    )
  }
}