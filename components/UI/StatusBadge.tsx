import { getStatusColor } from "../../lib/utils"

// ─── Props ────────────────────────────────────────────────────────────────────
interface StatusBadgeProps {
  status: string
}

// ─── Component ────────────────────────────────────────────────────────────────
// Displays a colored pill badge showing the member's status.
// Uses getStatusColor() from utils.ts to pick the right Tailwind classes.

export default function StatusBadge({ status }: StatusBadgeProps) {
  return (
    <span
      className={`
        inline-flex items-center px-2.5 py-0.5 
        rounded-full text-xs font-medium capitalize
        ${getStatusColor(status)}
      `}
    >
      {status}
    </span>
  )
}