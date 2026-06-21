"use client"

import { useState } from "react"
import { useQuery, useQueryClient } from "@tanstack/react-query"
import { Member } from "@/types/member"
import { formatDate, getRoleLabel } from "@/lib/utils"
import StatusBadge from "@/components/UI/StatusBadge"
import Link from "next/link"
import { signOut } from "next-auth/react"
import { useRouter } from "next/navigation"

const fetchAllMembers = async (): Promise<Member[]> => {
  const response = await fetch("/api/members")
  if (!response.ok) throw new Error("Failed to fetch members")
  const result = await response.json()
  return result.data
}

export default function AdminMembersPage() {
  const queryClient = useQueryClient()
  const router = useRouter()
  const [search, setSearch] = useState("")
  const [statusFilter, setStatusFilter] = useState("")
  const [actionLoading, setActionLoading] = useState<string | null>(null)

  const { data: members = [], isLoading } = useQuery({
    queryKey: ["admin-members"],
    queryFn: fetchAllMembers,
  })

  // ── Filter Members ─────────────────────────────────────────────────────────
  const filteredMembers = members.filter((member) => {
    const fullName = `${member.firstName} ${member.lastName}`.toLowerCase()
    const matchesSearch = fullName.includes(search.toLowerCase()) ||
      member.phoneNumber.includes(search) ||
      member.department.toLowerCase().includes(search.toLowerCase())
    const matchesStatus = statusFilter === "" || member.status === statusFilter
    return matchesSearch && matchesStatus
  })

  // ── Update Member Status ───────────────────────────────────────────────────
  const updateStatus = async (id: string, status: string) => {
    setActionLoading(id)
    try {
      await fetch(`/api/members/${id}`, {
        method: "PATCH",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ status }),
      })
      queryClient.invalidateQueries({ queryKey: ["admin-members"] })
    } finally {
      setActionLoading(null)
    }
  }

  // ── Delete Member ──────────────────────────────────────────────────────────
  const deleteMember = async (id: string) => {
    if (!confirm("Are you sure you want to delete this member?")) return
    setActionLoading(id)
    try {
      await fetch(`/api/members/${id}`, { method: "DELETE" })
      queryClient.invalidateQueries({ queryKey: ["admin-members"] })
    } finally {
      setActionLoading(null)
    }
  }

  return (
    <div className="min-h-screen bg-gray-50">

      {/* Header */}
      <header className="bg-white border-b border-gray-200 px-6 py-4">
        <div className="max-w-7xl mx-auto flex items-center justify-between">
          <div>
            <h1 className="text-xl font-bold text-gray-900">All Members</h1>
            <p className="text-xs text-gray-500">{members.length} total members</p>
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

      <div className="max-w-7xl mx-auto px-6 py-8">

        {/* Search & Filter */}
        <div className="flex gap-3 mb-6 flex-wrap">
          <input
            type="text"
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            placeholder="Search by name, phone or department..."
            className="flex-1 min-w-64 px-4 py-2 border border-gray-300 rounded-lg
                       text-sm focus:outline-none focus:ring-2 focus:ring-green-500
                       text-gray-900"
          />
          <select
            value={statusFilter}
            onChange={(e) => setStatusFilter(e.target.value)}
            className="px-4 py-2 border border-gray-300 rounded-lg text-sm
                       focus:outline-none focus:ring-2 focus:ring-green-500
                       bg-white text-gray-900"
          >
            <option value="">All Statuses</option>
            <option value="pending">Pending</option>
            <option value="active">Active</option>
            <option value="inactive">Inactive</option>
          </select>
        </div>

        {/* Members Table */}
        <div className="bg-white rounded-xl border border-gray-200 overflow-hidden">
          {isLoading ? (
            <div className="p-8 text-center text-gray-500">Loading members...</div>
          ) : filteredMembers.length === 0 ? (
            <div className="p-8 text-center text-gray-500">No members found</div>
          ) : (
            <div className="overflow-x-auto">
              <table className="w-full">
                <thead className="bg-gray-50 border-b border-gray-200">
                  <tr>
                    <th className="px-4 py-3 text-left text-xs font-medium text-gray-500 uppercase">Member</th>
                    <th className="px-4 py-3 text-left text-xs font-medium text-gray-500 uppercase">Contact</th>
                    <th className="px-4 py-3 text-left text-xs font-medium text-gray-500 uppercase">Department</th>
                    <th className="px-4 py-3 text-left text-xs font-medium text-gray-500 uppercase">Status</th>
                    <th className="px-4 py-3 text-left text-xs font-medium text-gray-500 uppercase">Joined</th>
                    <th className="px-4 py-3 text-left text-xs font-medium text-gray-500 uppercase">Actions</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-gray-100">
                  {filteredMembers.map((member) => (
                    <tr key={member.id} className="hover:bg-gray-50">
                      <td className="px-4 py-3">
                        <p className="font-medium text-gray-900">
                          {member.firstName} {member.lastName}
                        </p>
                        <p className="text-xs text-gray-500">{getRoleLabel(member.role)}</p>
                      </td>
                      <td className="px-4 py-3">
                        <p className="text-sm text-gray-700">{member.phoneNumber}</p>
                        {member.email && (
                          <p className="text-xs text-gray-500">{member.email}</p>
                        )}
                      </td>
                      <td className="px-4 py-3">
                        <p className="text-sm text-gray-700">{member.department}</p>
                      </td>
                      <td className="px-4 py-3">
                        <StatusBadge status={member.status} />
                      </td>
                      <td className="px-4 py-3">
                        <p className="text-xs text-gray-500">{formatDate(member.joinedAt)}</p>
                      </td>
                      <td className="px-4 py-3">
                        <div className="flex gap-2">
                          {member.status === "pending" && (
                            <button
                              onClick={() => updateStatus(member.id, "active")}
                              disabled={actionLoading === member.id}
                              className="px-2.5 py-1 bg-green-500 text-white text-xs
                                         rounded-lg hover:bg-green-600 transition-colors
                                         disabled:opacity-50"
                            >
                              Approve
                            </button>
                          )}
                          {member.status === "active" && (
                            <button
                              onClick={() => updateStatus(member.id, "inactive")}
                              disabled={actionLoading === member.id}
                              className="px-2.5 py-1 bg-yellow-500 text-white text-xs
                                         rounded-lg hover:bg-yellow-600 transition-colors
                                         disabled:opacity-50"
                            >
                              Deactivate
                            </button>
                          )}
                          {member.status === "inactive" && (
                            <button
                              onClick={() => updateStatus(member.id, "active")}
                              disabled={actionLoading === member.id}
                              className="px-2.5 py-1 bg-green-500 text-white text-xs
                                         rounded-lg hover:bg-green-600 transition-colors
                                         disabled:opacity-50"
                            >
                              Reactivate
                            </button>
                          )}
                          <button
                            onClick={() => router.push(`/admin/members/${member.id}/edit`)}
                            className="px-2.5 py-1 bg-blue-500 text-white text-xs
                                       rounded-lg hover:bg-blue-600 transition-colors"
                          >
                            Edit
                          </button>
                          <button
                            onClick={() => deleteMember(member.id)}
                            disabled={actionLoading === member.id}
                            className="px-2.5 py-1 bg-red-500 text-white text-xs
                                       rounded-lg hover:bg-red-600 transition-colors
                                       disabled:opacity-50"
                          >
                            Delete
                          </button>
                        </div>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          )}
        </div>
      </div>
    </div>
  )
}