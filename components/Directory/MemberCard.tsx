import { Member } from "@/types/member"
import { getWhatsAppLink, getPhoneLink, getInitials, getRoleLabel, formatDate } from "@/lib/utils"
import StatusBadge from "@/components/UI/StatusBadge"
import Link from "next/link"
import { FaPhone, FaWhatsapp } from "react-icons/fa";

interface MemberCardProps {
  member: Member
  isSelected: boolean
  onClick: () => void
}

export default function MemberCard({ member, isSelected, onClick }: MemberCardProps) {
  return (
    <div
      onClick={onClick}
      className={`p-4 rounded-xl border cursor-pointer transition-all duration-200
                  ${isSelected
                    ? "border-green-500 bg-green-50 shadow-md"
                    : "border-gray-200 bg-white hover:border-green-300 hover:shadow-sm"
                  }`}
    >
      <div className="flex items-start gap-3">

        {/* Avatar */}
        {member.avatarUrl ? (
          <img
            src={member.avatarUrl}
            alt={`${member.firstName} ${member.lastName}`}
            className="w-12 h-12 rounded-full object-cover shrink-0"
          />
        ) : (
          <div className="w-12 h-12 rounded-full bg-green-500 flex items-center
                          justify-center shrink-0">
            <span className="text-white font-semibold text-sm">
              {getInitials(`${member.firstName} ${member.lastName}`)}
            </span>
          </div>
        )}

        {/* Details */}
        <div className="flex-1 min-w-0">
          <div className="flex items-center justify-between gap-2">
            <Link
              href={`/members/${member.id}`}
              onClick={(e) => e.stopPropagation()}
              className="font-semibold text-gray-900 truncate hover:text-green-600
                         hover:underline transition-colors"
            >
              {member.firstName} {member.lastName}
            </Link>
            <StatusBadge status={member.status} />
          </div>

          <p className="text-sm text-gray-500 mt-0.5">
            {getRoleLabel(member.role)} · {member.department}
          </p>

          <p className="text-xs text-gray-400 mt-0.5 truncate">
            {member.address}
          </p>

          <p className="text-xs text-gray-400 mt-0.5">
            Joined {formatDate(member.joinedAt)}
          </p>

          {/* Contact Buttons */}
          <div className="flex gap-2 mt-3">
            <a
              href={getWhatsAppLink(member.phoneNumber)}
              target="_blank"
              rel="noopener noreferrer"
              onClick={(e) => e.stopPropagation()}
              className="flex items-center gap-1.5 px-3 py-1.5 bg-green-500
                         text-white text-xs font-medium rounded-lg
                         hover:bg-green-600 transition-colors"
            >
               <FaWhatsapp /> 
            </a>
            <a
              href={getPhoneLink(member.phoneNumber)}
              onClick={(e) => e.stopPropagation()}
              className="flex items-center gap-1.5 px-3 py-1.5 bg-gray-100
                         text-gray-700 text-xs font-medium rounded-lg
                         hover:bg-gray-200 transition-colors"
            >
              <FaPhone /> Call
            </a>
          </div>
        </div>
      </div>
    </div>
  )
}