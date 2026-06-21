"use client"

import { useState } from "react"
import Link from "next/link"

interface PhoneVerificationProps {
  onVerified: (memberName: string) => void
}

export default function PhoneVerification({ onVerified }: PhoneVerificationProps) {
  const [phoneNumber, setPhoneNumber] = useState("")
  const [isChecking, setIsChecking] = useState(false)
  const [error, setError] = useState("")
  const [status, setStatus] = useState<"idle" | "pending" | "inactive" | "not_found">("idle")

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault()
    setIsChecking(true)
    setError("")
    setStatus("idle")

    try {
      const response = await fetch("/api/verify", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ phoneNumber }),
      })

      const result = await response.json()

      if (result.verified) {
        // Store verification in sessionStorage so user doesn't
        // have to re-enter their number during the same browser session.
        // sessionStorage is cleared when the browser tab is closed.
        sessionStorage.setItem("acm_verified", "true")
        sessionStorage.setItem("acm_member_name", result.member.firstName)
        onVerified(result.member.firstName)
      } else {
        setStatus(result.reason)
        setError(result.message)
      }

    } catch {
      setError("Something went wrong. Please try again.")
    } finally {
      setIsChecking(false)
    }
  }

  return (
    <div className="min-h-screen bg-gray-50 flex items-center justify-center px-4">
      <div className="max-w-md w-full">

        {/* Header */}
        <div className="text-center mb-8">
          <img
            src="/acmlg.png"
            alt="ACM logo"
            className="w-16 h-16 rounded-full object-cover mx-auto mb-4"
          />
          <h1 className="text-2xl font-bold text-gray-900">
            ACM Member Directory
          </h1>
          <p className="text-gray-500 mt-2">
            Enter your registered phone number to access the directory
          </p>
        </div>

        {/* Status Messages */}
        {status === "pending" && (
          <div className="mb-6 p-4 bg-yellow-50 border border-yellow-200 rounded-xl">
            <p className="text-yellow-800 text-center text-sm font-medium">
              ⏳ Pending Approval
            </p>
            <p className="text-yellow-700 text-center text-sm mt-1">{error}</p>
          </div>
        )}

        {status === "inactive" && (
          <div className="mb-6 p-4 bg-red-50 border border-red-200 rounded-xl">
            <p className="text-red-800 text-center text-sm font-medium">
              ❌ Account Deactivated
            </p>
            <p className="text-red-700 text-center text-sm mt-1">{error}</p>
          </div>
        )}

        {status === "not_found" && (
          <div className="mb-6 p-4 bg-red-50 border border-red-200 rounded-xl">
            <p className="text-red-800 text-center text-sm font-medium">
              📵 Not Registered
            </p>
            <p className="text-red-700 text-center text-sm mt-1">{error}</p>
          </div>
        )}

        {/* Verification Form */}
        <form
          onSubmit={handleSubmit}
          className="bg-white shadow-sm rounded-xl p-8 space-y-5"
        >
          <div>
            <label className="block text-sm font-medium text-gray-700 mb-1">
              Phone Number
            </label>
            <input
              type="tel"
              value={phoneNumber}
              onChange={(e) => {
                setPhoneNumber(e.target.value)
                setError("")
                setStatus("idle")
              }}
              placeholder="+2348012345678"
              required
              className="w-full px-4 py-2.5 border border-gray-300 rounded-lg
                         focus:outline-none focus:ring-2 focus:ring-green-500
                         focus:border-transparent text-gray-900"
            />
            <p className="mt-1 text-xs text-gray-500">
              Use the same number you registered with, including country code
            </p>
          </div>

          <button
            type="submit"
            disabled={isChecking}
            className="w-full py-3 bg-green-500 text-white font-medium rounded-lg
                       hover:bg-green-600 transition-colors disabled:opacity-50
                       disabled:cursor-not-allowed"
          >
            {isChecking ? "Verifying..." : "Access Directory"}
          </button>
        </form>

        {/* Register Link */}
        <p className="text-center text-sm text-gray-500 mt-6">
          Not registered yet?{" "}
          <Link
            href="/register"
            className="text-green-600 font-medium hover:text-green-700"
          >
            Register here
          </Link>
        </p>

      </div>
    </div>
  )
}