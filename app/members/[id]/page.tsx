"use client"

import { useQuery } from "@tanstack/react-query"
import { useParams, useRouter } from "next/navigation"
import { Member } from "@/types/member"
import {
  getWhatsAppLink,
  getPhoneLink,
  getInitials,
  getRoleLabel,
  formatDate,
} from "@/lib/utils"
import StatusBadge from "@/components/UI/StatusBadge"
import dynamic from "next/dynamic"
import Link from "next/link"

// ─── Dynamic Map Import ────────────────────────────────────────────────────────
// Same as before — Leaflet only works in the browser
const MemberLocationMap = dynamic(
  () => import("@/components/Map/MemberLocationMap"),
  {
    ssr: false,
    loading: () => (
      <div className="w-full h-full bg-gray-100 rounded-xl flex items-center
                      justify-center">
        <p className="text-gray-500 text-sm">Loading map...</p>
      </div>
    ),
  }
)

// ─── Fetch Single Member ───────────────────────────────────────────────────────
const fetchMember = async (id: string): Promise<Member> => {
  const response = await fetch(`/api/members/${id}`)
  if (!response.ok) throw new Error("Member not found")
  const result = await response.json()
  return result.data
}

export default function MemberProfilePage() {
  // useParams reads the [id] from the URL
  // Example: /members/abc123 → params.id = "abc123"
  const params = useParams()
  const router = useRouter()
  const id = params.id as string

  const { data: member, isLoading, error } = useQuery({
    queryKey: ["member", id],
    queryFn: () => fetchMember(id),
  })

  // ── Loading State ──────────────────────────────────────────────────────────
  if (isLoading) {
    return (
      <div className="min-h-screen bg-gray-50 flex items-center justify-center">
        <p className="text-gray-500">Loading member profile...</p>
      </div>
    )
  }

  // ── Error / Not Found State ────────────────────────────────────────────────
  if (error || !member) {
    return (
      <div className="min-h-screen bg-gray-50 flex items-center justify-center px-4">
        <div className="text-center">
          <p className="text-5xl mb-4">😕</p>
          <h1 className="text-xl font-bold text-gray-900 mb-2">Member Not Found</h1>
          <p className="text-gray-500 mb-6">
            This member doesn&apos;t exist or has been removed.
          </p>
          <Link
            href="/directory"
            className="px-6 py-2.5 bg-green-500 text-white rounded-lg
                       hover:bg-green-600 transition-colors text-sm font-medium"
          >
            Back to Directory
          </Link>
        </div>
      </div>
    )
  }

  // ── Member Found — Show Profile ────────────────────────────────────────────
  return (
    <div className="min-h-screen bg-gray-50">

      {/* Header */}
      <header className="bg-white border-b border-gray-200 px-4 py-3">
        <div className="max-w-3xl mx-auto flex items-center justify-between">
          <button
            onClick={() => router.back()}
            className="text-sm text-gray-600 hover:text-gray-900 flex items-center gap-1"
          >
            ← Back
          </button>
          <Link href="/directory" className="text-sm text-green-600 hover:text-green-700">
            View Directory
          </Link>
        </div>
      </header>

      <div className="max-w-3xl mx-auto px-4 py-8">

        {/* Profile Card */}
        <div className="bg-white rounded-2xl border border-gray-200 p-8 mb-6">
          <div className="flex flex-col sm:flex-row items-center sm:items-start gap-6">

            {/* Avatar */}
            {member.avatarUrl ? (
              <img
                src={member.avatarUrl}
                alt={`${member.firstName} ${member.lastName}`}
                className="w-24 h-24 rounded-full object-cover flex-shrink-0"
              />
            ) : (
              <div className="w-24 h-24 rounded-full bg-green-500 flex items-center
                              justify-center flex-shrink-0">
                <span className="text-white font-bold text-2xl">
                  {getInitials(`${member.firstName} ${member.lastName}`)}
                </span>
              </div>
            )}

            {/* Info */}
            <div className="flex-1 text-center sm:text-left">
              <div className="flex flex-col sm:flex-row sm:items-center gap-2 mb-2">
                <h1 className="text-2xl font-bold text-gray-900">
                  {member.firstName} {member.lastName}
                </h1>
                <StatusBadge status={member.status} />
              </div>
              <p className="text-gray-500 mb-4">
                {getRoleLabel(member.role)} · {member.department}
              </p>

              {/* Contact Buttons */}
              <div className="flex gap-3 justify-center sm:justify-start">
                <a
                  href={getWhatsAppLink(member.phoneNumber)}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="flex items-center gap-2 px-5 py-2.5 bg-green-500
                             text-white text-sm font-medium rounded-xl
                             hover:bg-green-600 transition-colors"
                >
                  💬 WhatsApp
                </a>
                <a
                  href={getPhoneLink(member.phoneNumber)}
                  className="flex items-center gap-2 px-5 py-2.5 bg-gray-100
                             text-gray-700 text-sm font-medium rounded-xl
                             hover:bg-gray-200 transition-colors"
                >
                  📞 Call
                </a>
              </div>
            </div>
          </div>
        </div>

        {/* Details Grid */}
        <div className="grid sm:grid-cols-2 gap-4 mb-6">
          <div className="bg-white rounded-xl border border-gray-200 p-5">
            <p className="text-xs text-gray-400 uppercase font-medium mb-1">Phone Number</p>
            <p className="text-gray-900 font-medium">{member.phoneNumber}</p>
          </div>

          {member.email && (
            <div className="bg-white rounded-xl border border-gray-200 p-5">
              <p className="text-xs text-gray-400 uppercase font-medium mb-1">Email</p>
              <p className="text-gray-900 font-medium">{member.email}</p>
            </div>
          )}

          <div className="bg-white rounded-xl border border-gray-200 p-5">
            <p className="text-xs text-gray-400 uppercase font-medium mb-1">Department</p>
            <p className="text-gray-900 font-medium">{member.department}</p>
          </div>

          <div className="bg-white rounded-xl border border-gray-200 p-5">
            <p className="text-xs text-gray-400 uppercase font-medium mb-1">Role</p>
            <p className="text-gray-900 font-medium">{getRoleLabel(member.role)}</p>
          </div>

          <div className="bg-white rounded-xl border border-gray-200 p-5 sm:col-span-2">
            <p className="text-xs text-gray-400 uppercase font-medium mb-1">Address</p>
            <p className="text-gray-900 font-medium">{member.address}</p>
          </div>

          <div className="bg-white rounded-xl border border-gray-200 p-5 sm:col-span-2">
            <p className="text-xs text-gray-400 uppercase font-medium mb-1">Member Since</p>
            <p className="text-gray-900 font-medium">{formatDate(member.joinedAt)}</p>
          </div>
        </div>

        {/* Map */}
        <div className="bg-white rounded-xl border border-gray-200 p-4">
          <p className="text-sm font-medium text-gray-700 mb-3">Location</p>
          <div className="h-64 rounded-lg overflow-hidden">
            <MemberLocationMap lat={member.lat} lng={member.lng} name={`${member.firstName} ${member.lastName}`} />
          </div>
        </div>

      </div>
    </div>
  )
}