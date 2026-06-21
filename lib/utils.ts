// ─── Format Phone Number for WhatsApp ─────────────────────────────────────────
// WhatsApp links require the number WITHOUT the + sign.
// Example: +2348012345678 → https://wa.me/2348012345678
// This function strips the + and builds the full WhatsApp link.

export function getWhatsAppLink(phoneNumber: string): string {
  const cleaned = phoneNumber.replace("+", "") // remove the + sign
  return `https://wa.me/${cleaned}`
}

// ─── Format Phone Number for Calling ──────────────────────────────────────────
// tel: links allow users to tap and call directly from their phone browser.
// Example: +2348012345678 → tel:+2348012345678

export function getPhoneLink(phoneNumber: string): string {
  return `tel:${phoneNumber}`
}

// ─── Get Member Initials ───────────────────────────────────────────────────────
// Used to show initials in the avatar when no photo is uploaded.
// Example: "John Adeyemi" → "JA"
// Example: "Mary" → "M"

export function getInitials(name: string): string {
  return name
    .split(" ")                        // split name into words ["John", "Adeyemi"]
    .map((word) => word[0])            // take first letter of each word ["J", "A"]
    .join("")                          // join them together "JA"
    .toUpperCase()                     // make uppercase just in case
    .slice(0, 2)                       // max 2 letters even if name has 3+ words
}

// ─── Format Date ──────────────────────────────────────────────────────────────
// Converts an ISO date string to a human-readable format.
// Example: "2024-01-15T10:30:00.000Z" → "January 15, 2024"

export function formatDate(dateString: string): string {
  return new Date(dateString).toLocaleDateString("en-US", {
    year: "numeric",
    month: "long",
    day: "numeric",
  })
}

// ─── Get Status Color ─────────────────────────────────────────────────────────
// Returns a Tailwind CSS color class based on member status.
// Used in the StatusBadge component to color-code member statuses.

export function getStatusColor(status: string): string {
  switch (status) {
    case "active":
      return "bg-green-100 text-green-800"   // green for active
    case "inactive":
      return "bg-red-100 text-red-800"       // red for inactive
    case "pending":
      return "bg-yellow-100 text-yellow-800" // yellow for pending
    default:
      return "bg-gray-100 text-gray-800"     // gray for unknown
  }
}

// ─── Get Role Label ───────────────────────────────────────────────────────────
// Converts a role value to a properly capitalized display label.
// Example: "pastor" → "Pastor"

export function getRoleLabel(role: string): string {
  return role.charAt(0).toUpperCase() + role.slice(1)
}

// ─── Church Departments ───────────────────────────────────────────────────────
// A fixed list of departments used to populate the registration form dropdown.
// Centralizing this here means you only update it in one place.

export const DEPARTMENTS = [
  "Choir",
  "Ushering",
  "Media & Technology",
  "Youth Ministry",
  "Prayer Team",
  "Evangelism",
  "Protocol",
  "Finance",
  "Welfare",
] as const // "as const" makes this a readonly tuple — values cannot be changed