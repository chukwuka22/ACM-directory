"use client"

import { useQuery } from "@tanstack/react-query"
import { useState } from "react"

interface Event {
  id: string
  title: string
  description: string
  imageBase64: string
  eventDate: string
}

const fetchEvents = async (): Promise<Event[]> => {
  const response = await fetch("/api/events")
  if (!response.ok) throw new Error("Failed to fetch events")
  const result = await response.json()
  return result.data
}

export default function EventsSection() {
  const { data: events = [], isLoading } = useQuery({
    queryKey: ["events"],
    queryFn: fetchEvents,
  })

  // Tracks which event's description is currently expanded
  // We store the event ID — null means no event is expanded
  const [expandedId, setExpandedId] = useState<string | null>(null)

  const toggleDescription = (id: string) => {
    // If this event is already expanded, collapse it
    // If it's not expanded, expand it and collapse any other open one
    setExpandedId(expandedId === id ? null : id)
  }

  if (isLoading) {
    return (
      <div className="grid md:grid-cols-3 gap-6">
        {[1, 2, 3].map((i) => (
          <div
            key={i}
            className="bg-white rounded-xl border border-gray-200 overflow-hidden animate-pulse"
          >
            <div className="w-full h-48 bg-gray-200" />
            <div className="p-4 space-y-2">
              <div className="h-4 bg-gray-200 rounded w-3/4" />
              <div className="h-3 bg-gray-200 rounded w-1/2" />
            </div>
          </div>
        ))}
      </div>
    )
  }

  if (events.length === 0) {
    return (
      <div className="text-center py-16">
        <p className="text-5xl mb-4">📅</p>
        <p className="text-gray-500">No events yet. Check back soon!</p>
      </div>
    )
  }

  return (
    <div className="grid md:grid-cols-3 gap-6">
      {events.map((event) => (
        <div
          key={event.id}
          className="bg-white rounded-xl border border-gray-200 overflow-hidden
                     shadow-sm hover:shadow-md transition-shadow duration-200"
        >
          {/* Event Image */}
          <div className="relative">
            <img
              src={event.imageBase64}
              alt={event.title}
              className="w-full h-48 object-cover"
            />
            {/* Date badge on top of image */}
            <div className="absolute top-3 left-3 bg-green-500 text-white
                            px-3 py-1 rounded-full text-xs font-medium">
              📅 {new Date(event.eventDate).toLocaleDateString("en-US", {
                month: "short",
                day: "numeric",
                year: "numeric",
              })}
            </div>
          </div>

          {/* Event Details */}
          <div className="p-4">
            <h3 className="font-bold text-gray-900 text-lg mb-1">
              {event.title}
            </h3>
            <p className="text-sm text-green-600 mb-3">
              🕐 {new Date(event.eventDate).toLocaleTimeString("en-US", {
                hour: "2-digit",
                minute: "2-digit",
              })}
            </p>

            {/* Toggle Description Button */}
            <button
              onClick={() => toggleDescription(event.id)}
              className="text-sm text-green-600 font-medium hover:text-green-700
                         transition-colors flex items-center gap-1"
            >
              {expandedId === event.id ? "Hide Details ▲" : "View Details ▼"}
            </button>

            {/* Description — only shown when expanded */}
            {expandedId === event.id && (
              <div className="mt-3 pt-3 border-t border-gray-100">
                <p className="text-sm text-gray-600 leading-relaxed">
                  {event.description}
                </p>
              </div>
            )}
          </div>
        </div>
      ))}
    </div>
  )
}