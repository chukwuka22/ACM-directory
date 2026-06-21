import { z } from "zod"

// ─── Phone Number Validation ───────────────────────────────────────────────────
// E.164 is the international phone number format.
// It always starts with + followed by country code and number.
// Example: +2348012345678 (Nigeria), +14155552671 (USA)
// The regex checks: starts with +, followed by 7 to 15 digits.

const phoneRegex = /^\+[1-9]\d{6,14}$/

// ─── Member Registration Schema ───────────────────────────────────────────────
// This validates data submitted from the public registration form.
// Every field here has a rule — if the rule is broken, Zod returns a clear error.

export const createMemberSchema = z.object({

 firstName: z
    .string()
    .min(2, "First name must be at least 2 characters")
    .max(50, "First name must be less than 50 characters"),

lastName: z
    .string()
    .min(2, "Last name must be at least 2 characters")
    .max(50, "Last name must be less than 50 characters"),
  email: z
    .string()
    .email("Please enter a valid email address")         // must look like x@y.z
    .optional()                                          // email is not required
    .or(z.literal("")),                                  // empty string is also fine

  phoneNumber: z
    .string()
    .regex(phoneRegex, "Phone number must be in international format e.g. +2348012345678"),

  department: z
    .string()
    .min(1, "Please select a department"),               // cannot be empty

  role: z.enum(["member", "deacon", "elder", "pastor"], {
    error: () => ({ message: "Please select a valid role" })
  }),

  address: z
    .string()
    .min(5, "Please enter a valid address"),             // "Lagos" alone is too vague

  lat: z
    .number()
    .min(-90, "Invalid latitude")                        // latitude range is -90 to 90
    .max(90, "Invalid latitude"),

  lng: z
    .number()
    .min(-180, "Invalid longitude")                      // longitude range is -180 to 180
    .max(180, "Invalid longitude"),

  avatarUrl: z
    .string()
    .url("Please enter a valid URL")                     // must be a proper URL if provided
    .optional()
    .or(z.literal("")),                                  // empty string is also fine
})

// ─── Update Member Schema ─────────────────────────────────────────────────────
// This validates data submitted when an admin edits a member.
// .partial() makes every field optional — admin may only update one field.

export const updateMemberSchema = createMemberSchema.partial().extend({
  status: z.enum(["pending", "active", "inactive"]).optional(),
})

// ─── Admin Login Schema ────────────────────────────────────────────────────────
// Validates the admin login form.

export const adminLoginSchema = z.object({
  email: z
    .string()
    .email("Please enter a valid email address"),

  password: z
    .string()
    .min(8, "Password must be at least 8 characters"),
})

// ─── Type Exports ─────────────────────────────────────────────────────────────
// These extract TypeScript types directly from the Zod schemas.
// This means you don't have to define the types twice.
// "z.infer" reads the schema and produces the matching TypeScript type.

export type CreateMemberData = z.infer<typeof createMemberSchema>
export type UpdateMemberData = z.infer<typeof updateMemberSchema>
export type AdminLoginData = z.infer<typeof adminLoginSchema>