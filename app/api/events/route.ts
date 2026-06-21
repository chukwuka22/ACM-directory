import { NextRequest, NextResponse } from "next/server"
import { prisma } from "@/lib/prisma"

// ─── GET /api/events ──────────────────────────────────────────────────────────
// Returns all events ordered by event date (newest first)
// Used on the home page to display events to everyone

export async function GET() {
  try {
    const events = await prisma.event.findMany({
      orderBy: { eventDate: "desc" },
    })

    return NextResponse.json(
      { data: events },
      { status: 200 }
    )
  } catch (error) {
    console.error("GET /api/events error:", error)
    return NextResponse.json(
      { error: "Failed to fetch events" },
      { status: 500 }
    )
  }
}

// ─── POST /api/events ─────────────────────────────────────────────────────────
// Creates a new event — only admins should call this
// The image is received as a base64 string

export async function POST(request: NextRequest) {
  try {
    const body = await request.json()
    const { title, description, imageBase64, eventDate } = body

    // Basic validation
    if (!title || !description || !imageBase64 || !eventDate) {
      return NextResponse.json(
        { error: "All fields are required" },
        { status: 400 }
      )
    }

    const event = await prisma.event.create({
      data: {
        title,
        description,
        imageBase64,
        eventDate: new Date(eventDate),
      },
    })

    return NextResponse.json(
      { data: event, message: "Event created successfully" },
      { status: 201 }
    )
  } catch (error) {
    console.error("POST /api/events error:", error)
    return NextResponse.json(
      { error: "Failed to create event" },
      { status: 500 }
    )
  }
}