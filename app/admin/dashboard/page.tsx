"use client"

import { useQuery } from "@tanstack/react-query"
import { Member } from "@/types/member"
import { signOut } from "next-auth/react"
import Link from "next/link"
import StatusBadge from "@/components/UI/StatusBadge"
import { formatDate } from "@/lib/utils"

// ─── Fetch All Members ────────────────────────────────────────────────────────
const fetchAllMembers = async (): Promise<Member[]> => {
  const response = await fetch("/api/members")
  if (!response.ok) throw new Error("Failed to fetch members")
  const result = await response.json()
  return result.data
}

export default function AdminDashboardPage() {
  const { data: members = [], isLoading } = useQuery({
    queryKey: ["admin-members"],
    queryFn: fetchAllMembers,
  })

  // ── Statistics ─────────────────────────────────────────────────────────────
  const totalMembers = members.length
  const activeMembers = members.filter((m) => m.status === "active").length
  const pendingMembers = members.filter((m) => m.status === "pending").length
  const inactiveMembers = members.filter((m) => m.status === "inactive").length
  const recentPending = members.filter((m) => m.status === "pending").slice(0, 5)

  // ── Approve Member ─────────────────────────────────────────────────────────
  const approveMember = async (id: string) => {
    await fetch(`/api/members/${id}`, {
      method: "PATCH",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ status: "active" }),
    })
    window.location.reload()
  }

  return (
    <div className="min-h-screen bg-gray-50">

      {/* Header */}
      <header className="bg-white border-b border-gray-200 px-6 py-4">
        <div className="max-w-7xl mx-auto flex items-center justify-between">
          <div>
            <h1 className="text-xl font-bold text-gray-900">Admin Dashboard</h1>
            <p className="text-xs text-gray-500">ACM Member Directory Management</p>
          </div>
          <div className="flex gap-3">
            <Link
              href="/admin/members"
              className="px-4 py-2 text-sm border border-gray-300 rounded-lg
                         hover:bg-gray-50 transition-colors text-gray-700"
            >
              All Members
            </Link>
            <Link
              href="/admin/events"
              className="px-4 py-2 text-sm border border-gray-300 rounded-lg
                         hover:bg-gray-50 transition-colors text-gray-700"
            >
              Events
            </Link>
            <Link
              href="/directory"
              className="px-4 py-2 text-sm border border-gray-300 rounded-lg
                         hover:bg-gray-50 transition-colors text-gray-700"
            >
              View Directory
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

      <div className="max-w-7xl mx-auto px-6 py-8">

        {/* Stats Cards */}
        <div className="grid grid-cols-2 md:grid-cols-4 gap-4 mb-8">
          <div className="bg-white rounded-xl p-5 border border-gray-200">
            <p className="text-sm text-gray-500">Total Members</p>
            <p className="text-3xl font-bold text-gray-900 mt-1">{totalMembers}</p>
          </div>
          <div className="bg-white rounded-xl p-5 border border-gray-200">
            <p className="text-sm text-gray-500">Active</p>
            <p className="text-3xl font-bold text-green-600 mt-1">{activeMembers}</p>
          </div>
          <div className="bg-white rounded-xl p-5 border border-gray-200">
            <p className="text-sm text-gray-500">Pending</p>
            <p className="text-3xl font-bold text-yellow-600 mt-1">{pendingMembers}</p>
          </div>
          <div className="bg-white rounded-xl p-5 border border-gray-200">
            <p className="text-sm text-gray-500">Inactive</p>
            <p className="text-3xl font-bold text-red-600 mt-1">{inactiveMembers}</p>
          </div>
        </div>

        {/* Pending Approvals */}
        <div className="bg-white rounded-xl border border-gray-200 p-6">
          <div className="flex items-center justify-between mb-4">
            <h2 className="font-semibold text-gray-900">Pending Approvals</h2>
            <Link
              href="/admin/members"
              className="text-sm text-green-600 hover:text-green-700"
            >
              View all →
            </Link>
          </div>

          {isLoading ? (
            <p className="text-gray-500 text-sm">Loading...</p>
          ) : recentPending.length === 0 ? (
            <div className="text-center py-8">
              <p className="text-4xl mb-2">✅</p>
              <p className="text-gray-500 text-sm">No pending approvals</p>
            </div>
          ) : (
            <div className="space-y-3">
              {recentPending.map((member) => (
                <div
                  key={member.id}
                  className="flex items-center justify-between p-4
                             bg-yellow-50 border border-yellow-200 rounded-lg"
                >
                  <div>
                    <p className="font-medium text-gray-900">
                      {member.firstName} {member.lastName}
                    </p>
                    <p className="text-sm text-gray-500">
                      {member.department} · {member.phoneNumber}
                    </p>
                    <p className="text-xs text-gray-400">
                      Registered {formatDate(member.joinedAt)}
                    </p>
                  </div>
                  <div className="flex gap-2">
                    <button
                      onClick={() => approveMember(member.id)}
                      className="px-3 py-1.5 bg-green-500 text-white text-sm
                                 font-medium rounded-lg hover:bg-green-600
                                 transition-colors"
                    >
                      Approve
                    </button>
                    <StatusBadge status={member.status} />
                  </div>
                </div>
              ))}
            </div>
          )}
        </div>
      </div>
    </div>
  )
}