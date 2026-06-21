import { Member } from "@/types/member"
import MemberCard from "./MemberCard"

interface MemberListProps {
  members: Member[]
  selectedMemberId: string | null
  onMemberClick: (member: Member) => void
  isLoading: boolean
}

export default function MemberList({
  members,
  selectedMemberId,
  onMemberClick,
  isLoading,
}: MemberListProps) {

  // ── Loading State ──────────────────────────────────────────────────────────
  if (isLoading) {
    return (
      <div className="space-y-3">
        {/* Skeleton loading cards */}
        {[1, 2, 3, 4, 5].map((i) => (
          <div key={i} className="p-4 rounded-xl border border-gray-200 bg-white animate-pulse">
            <div className="flex items-start gap-3">
              <div className="w-12 h-12 rounded-full bg-gray-200" />
              <div className="flex-1 space-y-2">
                <div className="h-4 bg-gray-200 rounded w-3/4" />
                <div className="h-3 bg-gray-200 rounded w-1/2" />
                <div className="h-3 bg-gray-200 rounded w-2/3" />
              </div>
            </div>
          </div>
        ))}
      </div>
    )
  }

  // ── Empty State ────────────────────────────────────────────────────────────
  if (members.length === 0) {
    return (
      <div className="flex flex-col items-center justify-center py-16 text-center">
        <div className="text-5xl mb-4">🔍</div>
        <h3 className="font-semibold text-gray-900 mb-1">No members found</h3>
        <p className="text-sm text-gray-500">
          Try adjusting your search or filters
        </p>
      </div>
    )
  }

  // ── Member List ────────────────────────────────────────────────────────────
  return (
    <div className="space-y-3">
      {members.map((member) => (
        <MemberCard
          key={member.id}
          member={member}
          isSelected={selectedMemberId === member.id}
          onClick={() => onMemberClick(member)}
        />
      ))}
    </div>
  )
}