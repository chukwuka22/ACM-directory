"use client"

import { useState } from "react"
import { useQuery, useQueryClient } from "@tanstack/react-query"
import Link from "next/link"
import { signOut } from "next-auth/react"
import { formatDate } from "@/lib/utils"

interface Event {
  id: string
  title: string
  description: string
  imageBase64: string
  eventDate: string
  createdAt: string
}

// ─── Fetch Events ─────────────────────────────────────────────────────────────
const fetchEvents = async (): Promise<Event[]> => {
  const response = await fetch("/api/events")
  if (!response.ok) throw new Error("Failed to fetch events")
  const result = await response.json()
  return result.data
}

export default function AdminEventsPage() {
  const queryClient = useQueryClient()

  const { data: events = [], isLoading } = useQuery({
    queryKey: ["events"],
    queryFn: fetchEvents,
  })

  // ── Form State ─────────────────────────────────────────────────────────────
  const [title, setTitle] = useState("")
  const [description, setDescription] = useState("")
  const [eventDate, setEventDate] = useState("")
  const [eventTime, setEventTime] = useState("")
  const [imageBase64, setImageBase64] = useState("")
  const [imagePreview, setImagePreview] = useState("")
  const [isSubmitting, setIsSubmitting] = useState(false)
  const [submitMessage, setSubmitMessage] = useState("")
  const [submitStatus, setSubmitStatus] = useState<"idle" | "success" | "error">("idle")
  const [deletingId, setDeletingId] = useState<string | null>(null)

  // ── Handle Image Upload ────────────────────────────────────────────────────
  // When admin selects an image file, we convert it to base64
  // Base64 is a way of encoding binary files (like images) as a text string
  // so they can be stored in the database

  const handleImageUpload = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0]
    if (!file) return

    // Check file size — limit to 2MB to keep database size manageable
    if (file.size > 2 * 1024 * 1024) {
      alert("Image must be smaller than 2MB")
      return
    }

    // FileReader converts the image file to a base64 string
    const reader = new FileReader()
    reader.onloadend = () => {
      const base64 = reader.result as string
      setImageBase64(base64)
      setImagePreview(base64)
      // We use the same string for both storage and preview
    }
    reader.readAsDataURL(file)
    // readAsDataURL reads the file and converts it to:
    // "data:image/jpeg;base64,/9j/4AAQSkZJRg..."
  }

  // ── Handle Form Submit ─────────────────────────────────────────────────────
  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault()

    if (!imageBase64) {
      setSubmitStatus("error")
      setSubmitMessage("Please select an image")
      return
    }

    setIsSubmitting(true)
    setSubmitStatus("idle")

    try {
      // Combine date and time into a single datetime string
      // Example: "2025-12-25" + "10:00" → "2025-12-25T10:00"
      const combinedDateTime = `${eventDate}T${eventTime}`

      const response = await fetch("/api/events", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          title,
          description,
          imageBase64,
          eventDate: combinedDateTime,
        }),
      })

      const result = await response.json()

      if (!response.ok) {
        throw new Error(result.error || "Failed to create event")
      }

      setSubmitStatus("success")
      setSubmitMessage("Event created successfully!")

      // Reset the form
      setTitle("")
      setDescription("")
      setEventDate("")
      setEventTime("")
      setImageBase64("")
      setImagePreview("")

      // Refresh the events list
      queryClient.invalidateQueries({ queryKey: ["events"] })

    } catch (error: unknown) {
      setSubmitStatus("error")
      setSubmitMessage(
        error instanceof Error ? error.message : "Something went wrong"
      )
    } finally {
      setIsSubmitting(false)
    }
  }

  // ── Handle Delete ──────────────────────────────────────────────────────────
  const handleDelete = async (id: string) => {
    if (!confirm("Are you sure you want to delete this event?")) return

    setDeletingId(id)
    try {
      await fetch(`/api/events/${id}`, { method: "DELETE" })
      queryClient.invalidateQueries({ queryKey: ["events"] })
    } finally {
      setDeletingId(null)
    }
  }

  return (
    <div className="min-h-screen bg-gray-50">

      {/* Header */}
      <header className="bg-white border-b border-gray-200 px-6 py-4">
        <div className="max-w-5xl mx-auto flex items-center justify-between">
          <div>
            <h1 className="text-xl font-bold text-gray-900">Manage Events</h1>
            <p className="text-xs text-gray-500">ACM Member Directory</p>
          </div>
          <div className="flex gap-3">
            <Link
              href="/admin/dashboard"
              className="px-4 py-2 text-sm border border-gray-300 rounded-lg
                         hover:bg-gray-50 transition-colors text-gray-700"
            >
              Dashboard
            </Link>
            <button
              onClick={() => signOut({ callbackUrl: "/admin" })}
              className="px-4 py-2 text-sm bg-red-500 text-white rounded-lg
                         hover:bg-red-600 transition-colors"
            >
              Sign Out
            </button>
          </div>
        </div>
      </header>

      <div className="max-w-5xl mx-auto px-6 py-8 space-y-8">

        {/* Create Event Form */}
        <div className="bg-white rounded-xl border border-gray-200 p-6">
          <h2 className="text-lg font-semibold text-gray-900 mb-6">
            Create New Event
          </h2>

          {submitStatus === "success" && (
            <div className="mb-4 p-3 bg-green-50 border border-green-200 rounded-lg">
              <p className="text-green-800 text-sm text-center">{submitMessage}</p>
            </div>
          )}

          {submitStatus === "error" && (
            <div className="mb-4 p-3 bg-red-50 border border-red-200 rounded-lg">
              <p className="text-red-800 text-sm text-center">{submitMessage}</p>
            </div>
          )}

          <form onSubmit={handleSubmit} className="space-y-5">

            {/* Title */}
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-1">
                Event Title <span className="text-red-500">*</span>
              </label>
              <input
                type="text"
                value={title}
                onChange={(e) => setTitle(e.target.value)}
                placeholder="e.g. Sunday Service, Annual Thanksgiving"
                required
                className="w-full px-4 py-2.5 border border-gray-300 rounded-lg
                           focus:outline-none focus:ring-2 focus:ring-green-500
                           focus:border-transparent text-gray-900"
              />
            </div>

            {/* Date and Time */}
            <div className="grid grid-cols-2 gap-4">
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-1">
                  Event Date <span className="text-red-500">*</span>
                </label>
                <input
                  type="date"
                  value={eventDate}
                  onChange={(e) => setEventDate(e.target.value)}
                  required
                  className="w-full px-4 py-2.5 border border-gray-300 rounded-lg
                             focus:outline-none focus:ring-2 focus:ring-green-500
                             focus:border-transparent text-gray-900"
                />
              </div>
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-1">
                  Event Time <span className="text-red-500">*</span>
                </label>
                <input
                  type="time"
                  value={eventTime}
                  onChange={(e) => setEventTime(e.target.value)}
                  required
                  className="w-full px-4 py-2.5 border border-gray-300 rounded-lg
                             focus:outline-none focus:ring-2 focus:ring-green-500
                             focus:border-transparent text-gray-900"
                />
              </div>
            </div>

            {/* Description */}
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-1">
                Description <span className="text-red-500">*</span>
              </label>
              <textarea
                value={description}
                onChange={(e) => setDescription(e.target.value)}
                placeholder="Describe the event..."
                required
                rows={4}
                className="w-full px-4 py-2.5 border border-gray-300 rounded-lg
                           focus:outline-none focus:ring-2 focus:ring-green-500
                           focus:border-transparent text-gray-900 resize-none"
              />
            </div>

            {/* Image Upload */}
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-1">
                Event Image <span className="text-red-500">*</span>
              </label>
              <input
                type="file"
                accept="image/*"
                onChange={handleImageUpload}
                className="w-full px-4 py-2.5 border border-gray-300 rounded-lg
                           focus:outline-none focus:ring-2 focus:ring-green-500
                           focus:border-transparent text-gray-900
                           file:mr-4 file:py-1 file:px-4 file:rounded-lg
                           file:border-0 file:text-sm file:font-medium
                           file:bg-green-50 file:text-green-700
                           hover:file:bg-green-100"
              />
              <p className="mt-1 text-xs text-gray-500">
                Maximum file size: 2MB. Supported formats: JPG, PNG, WebP
              </p>

              {/* Image Preview */}
              {imagePreview && (
                <div className="mt-3">
                  <p className="text-xs text-gray-500 mb-2">Preview:</p>
                  <img
                    src={imagePreview}
                    alt="Event preview"
                    className="w-full max-h-48 object-cover rounded-lg border border-gray-200"
                  />
                </div>
              )}
            </div>

            {/* Submit Button */}
            <button
              type="submit"
              disabled={isSubmitting}
              className="w-full py-3 bg-green-500 text-white font-medium rounded-lg
                         hover:bg-green-600 transition-colors disabled:opacity-50
                         disabled:cursor-not-allowed"
            >
              {isSubmitting ? "Creating Event..." : "Create Event"}
            </button>
          </form>
        </div>

        {/* Existing Events List */}
        <div className="bg-white rounded-xl border border-gray-200 p-6">
          <h2 className="text-lg font-semibold text-gray-900 mb-6">
            All Events ({events.length})
          </h2>

          {isLoading ? (
            <p className="text-gray-500 text-sm">Loading events...</p>
          ) : events.length === 0 ? (
            <div className="text-center py-8">
              <p className="text-4xl mb-2">📅</p>
              <p className="text-gray-500 text-sm">No events yet</p>
            </div>
          ) : (
            <div className="space-y-4">
              {events.map((event) => (
                <div
                  key={event.id}
                  className="flex gap-4 p-4 border border-gray-200 rounded-xl"
                >
                  {/* Event Image Thumbnail */}
                  <img
                    src={event.imageBase64}
                    alt={event.title}
                    className="w-20 h-20 object-cover rounded-lg flex-shrink-0"
                  />

                  {/* Event Details */}
                  <div className="flex-1 min-w-0">
                    <h3 className="font-semibold text-gray-900">{event.title}</h3>
                    <p className="text-sm text-green-600 mt-0.5">
                      📅 {new Date(event.eventDate).toLocaleDateString("en-US", {
                        weekday: "long",
                        year: "numeric",
                        month: "long",
                        day: "numeric",
                      })} at {new Date(event.eventDate).toLocaleTimeString("en-US", {
                        hour: "2-digit",
                        minute: "2-digit",
                      })}
                    </p>
                    <p className="text-sm text-gray-500 mt-1 line-clamp-2">
                      {event.description}
                    </p>
                    <p className="text-xs text-gray-400 mt-1">
                      Created {formatDate(event.createdAt)}
                    </p>
                  </div>

                  {/* Delete Button */}
                  <button
                    onClick={() => handleDelete(event.id)}
                    disabled={deletingId === event.id}
                    className="px-3 py-1.5 bg-red-500 text-white text-xs font-medium
                               rounded-lg hover:bg-red-600 transition-colors
                               disabled:opacity-50 self-start flex-shrink-0"
                  >
                    {deletingId === event.id ? "Deleting..." : "Delete"}
                  </button>
                </div>
              ))}
            </div>
          )}
        </div>
      </div>
    </div>
  )
}