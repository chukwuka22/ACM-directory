"use client"

import { useState, useMemo, useEffect } from "react"
import { useQuery } from "@tanstack/react-query"
import { Member } from "@/types/member"
import { useMemberStore } from "@/store/useMemberStore"
import { DEPARTMENTS } from "@/lib/utils"
import MemberList from "@/components/Directory/MemberList"
import PhoneVerification from "@/components/Directory/PhoneVerification"
import dynamic from "next/dynamic"
import Link from "next/link"

const MapView = dynamic(() => import("@/components/Map/MapView"), {
  ssr: false,
  loading: () => (
    <div className="w-full h-full bg-gray-100 rounded-xl flex items-center justify-center">
      <p className="text-gray-500">Loading map...</p>
    </div>
  ),
})

const fetchMembers = async (): Promise<Member[]> => {
  const response = await fetch("/api/members?status=active")
  if (!response.ok) throw new Error("Failed to fetch members")
  const result = await response.json()
  return result.data
}

export default function DirectoryPage() {

  // ── Verification State ─────────────────────────────────────────────────────
  // null means we haven't checked yet
  // false means not verified
  // true means verified
  const [isVerified, setIsVerified] = useState<boolean | null>(null)
  const [memberName, setMemberName] = useState("")

  // ── Check sessionStorage on page load ─────────────────────────────────────
  // If the user already verified in this browser session,
  // skip the verification screen and go straight to the directory
  useEffect(() => {
    const verified = sessionStorage.getItem("acm_verified")
    const name = sessionStorage.getItem("acm_member_name")
    if (verified === "true") {
      setIsVerified(true)
      setMemberName(name || "")
    } else {
      setIsVerified(false)
    }
  }, [])

  const handleVerified = (name: string) => {
    setIsVerified(true)
    setMemberName(name)
  }

  // ── React Query ────────────────────────────────────────────────────────────
  const { data: members = [], isLoading } = useQuery({
    queryKey: ["members"],
    queryFn: fetchMembers,
    refetchInterval: 30000,
    // Only fetch members if the user is verified
    enabled: isVerified === true,
  })

  const {
    selectedMemberId,
    setSelectedMemberId,
    searchQuery,
    setSearchQuery,
    selectedDepartment,
    setSelectedDepartment,
    resetFilters,
  } = useMemberStore()

  const [showMap, setShowMap] = useState(true)

  const filteredMembers = useMemo(() => {
    return members.filter((member) => {
      const fullName = `${member.firstName} ${member.lastName}`.toLowerCase()
      const matchesSearch = fullName.includes(searchQuery.toLowerCase())
      const matchesDepartment =
        selectedDepartment === "" || member.department === selectedDepartment
      return matchesSearch && matchesDepartment
    })
  }, [members, searchQuery, selectedDepartment])

  const handleMemberClick = (member: Member) => {
    setSelectedMemberId(member.id)
    setShowMap(true)
  }

  const handleMarkerClick = (member: Member) => {
    setSelectedMemberId(member.id)
  }

  // ── Sign Out of Directory ──────────────────────────────────────────────────
  const handleSignOut = () => {
    sessionStorage.removeItem("acm_verified")
    sessionStorage.removeItem("acm_member_name")
    setIsVerified(false)
    setMemberName("")
  }

  // ── Loading State ──────────────────────────────────────────────────────────
  // While we check sessionStorage, show nothing to avoid flash
  if (isVerified === null) {
    return (
      <div className="min-h-screen bg-gray-50 flex items-center justify-center">
        <p className="text-gray-500">Loading...</p>
      </div>
    )
  }

  // ── Not Verified — Show Phone Verification Screen ─────────────────────────
  if (!isVerified) {
    return <PhoneVerification onVerified={handleVerified} />
  }

  // ── Verified — Show Directory ──────────────────────────────────────────────
  return (
    <div className="h-screen flex flex-col bg-gray-50">

      {/* Header */}
      <header className="bg-white border-b border-gray-200 px-4 py-3 shrink-0">
        <div className="max-w-7xl mx-auto flex items-center justify-between">
          <div>
            <h1 className="text-xl font-bold text-gray-900">ACM Member Directory</h1>
            <p className="text-xs text-gray-500">
              {isLoading
                ? "Loading..."
                : `Welcome ${memberName} · ${filteredMembers.length} active members`}
            </p>
          </div>
          <div className="flex items-center gap-3">
            <Link
              href="/register"
              className="px-4 py-2 bg-green-500 text-white text-sm font-medium
                         rounded-lg hover:bg-green-600 transition-colors"
            >
              + Register
            </Link>
            <button
              onClick={handleSignOut}
              className="px-4 py-2 text-sm border border-gray-300 rounded-lg
                         hover:bg-gray-50 transition-colors text-gray-600"
            >
              Sign Out
            </button>
          </div>
        </div>
      </header>

      {/* Search & Filters */}
      <div className="bg-white border-b border-gray-200 px-4 py-3 shrink-0">
        <div className="max-w-7xl mx-auto flex gap-3 flex-wrap">
          <input
            type="text"
            value={searchQuery}
            onChange={(e) => setSearchQuery(e.target.value)}
            placeholder="Search by name..."
            className="flex-1 min-w-48 px-4 py-2 border border-gray-300 rounded-lg
                       text-sm focus:outline-none focus:ring-2 focus:ring-green-500
                       focus:border-transparent text-gray-900"
          />
          <select
            value={selectedDepartment}
            onChange={(e) => setSelectedDepartment(e.target.value)}
            className="px-4 py-2 border border-gray-300 rounded-lg text-sm
                       focus:outline-none focus:ring-2 focus:ring-green-500
                       focus:border-transparent bg-white text-gray-900"
          >
            <option value="">All Departments</option>
            {DEPARTMENTS.map((dept) => (
              <option key={dept} value={dept}>{dept}</option>
            ))}
          </select>
          {(searchQuery || selectedDepartment) && (
            <button
              onClick={resetFilters}
              className="px-4 py-2 text-sm text-gray-600 border border-gray-300
                         rounded-lg hover:bg-gray-50 transition-colors"
            >
              Clear
            </button>
          )}
          <div className="flex md:hidden border border-gray-300 rounded-lg overflow-hidden">
            <button
              onClick={() => setShowMap(true)}
              className={`px-3 py-2 text-sm ${showMap ? "bg-green-500 text-white" : "text-gray-600"}`}
            >
              Map
            </button>
            <button
              onClick={() => setShowMap(false)}
              className={`px-3 py-2 text-sm ${!showMap ? "bg-green-500 text-white" : "text-gray-600"}`}
            >
              List
            </button>
          </div>
        </div>
      </div>

      {/* Main Content */}
      <div className="flex-1 flex overflow-hidden max-w-7xl mx-auto w-full">

        {/* Member List Sidebar */}
        <div className={`
          w-full md:w-96 shrink-0 overflow-y-auto p-4 space-y-3
          ${showMap ? "hidden md:block" : "block"}
        `}>
          <MemberList
            members={filteredMembers}
            selectedMemberId={selectedMemberId}
            onMemberClick={handleMemberClick}
            isLoading={isLoading}
          />
        </div>

        {/* Map */}
        <div className={`
          flex-1 p-4
          ${showMap ? "block" : "hidden md:block"}
        `}>
          <MapView
            members={filteredMembers}
            selectedMemberId={selectedMemberId}
            onMarkerClick={handleMarkerClick}
          />
        </div>
      </div>
    </div>
  )
}