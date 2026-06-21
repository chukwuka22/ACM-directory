"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import { createMemberSchema } from "@/lib/validations";
import { DEPARTMENTS } from "@/lib/utils";

interface FormData {
  firstName: string;
  lastName: string;
  email: string;
  phoneNumber: string;
  department: string;
  role: string;
  address: string;
  lat: number | null;
  lng: number | null;
  avatarUrl: string;
}

interface FormErrors {
  [key: string]: string;
}

interface NominatimResult {
  display_name: string;
  lat: string;
  lon: string;
}

export default function RegisterForm() {
  const router = useRouter();

  const [formData, setFormData] = useState<FormData>({
    firstName: "",
    lastName: "",
    email: "",
    phoneNumber: "",
    department: "",
    role: "member",
    address: "",
    lat: null,
    lng: null,
    avatarUrl: "",
  });

  const [errors, setErrors] = useState<FormErrors>({});
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [submitStatus, setSubmitStatus] = useState<
    "idle" | "success" | "error"
  >("idle");
  const [submitMessage, setSubmitMessage] = useState("");
  const [addressSuggestions, setAddressSuggestions] = useState<
    NominatimResult[]
  >([]);
  const [isSearchingAddress, setIsSearchingAddress] = useState(false);
  const [openDropdown, setOpenDropdown] = useState<string | null>(null);
  // Tracks which custom dropdown is open — "department", "role", or null

  const handleChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const { name, value } = e.target;
    setFormData((prev) => ({ ...prev, [name]: value }));
    if (errors[name]) {
      setErrors((prev) => ({ ...prev, [name]: "" }));
    }
  };

  const handleAddressChange = async (
    e: React.ChangeEvent<HTMLInputElement>,
  ) => {
    const value = e.target.value;
    setFormData((prev) => ({ ...prev, address: value, lat: null, lng: null }));

    if (errors.address) {
      setErrors((prev) => ({ ...prev, address: "" }));
    }

    if (value.length < 3) {
      setAddressSuggestions([]);
      return;
    }

    // Only run in the browser — not on the server
    if (typeof window === "undefined") return;

    setIsSearchingAddress(true);

    try {
      const response = await fetch(
        `https://nominatim.openstreetmap.org/search?format=json&q=${encodeURIComponent(value)}&limit=5&countrycodes=ng`,
        { headers: { "Accept-Language": "en" } },
      );
      const results: NominatimResult[] = await response.json();
      setAddressSuggestions(results);
    } catch (error) {
      console.error("Address search error:", error);
    } finally {
      setIsSearchingAddress(false);
    }
  };

  const handleAddressSelect = (result: NominatimResult) => {
    setFormData((prev) => ({
      ...prev,
      address: result.display_name,
      lat: parseFloat(result.lat),
      lng: parseFloat(result.lon),
    }));
    setAddressSuggestions([]);
  };

  const validateForm = (): boolean => {
    const result = createMemberSchema.safeParse({
      ...formData,
      lat: formData.lat ?? 0,
      lng: formData.lng ?? 0,
    });

    if (!result.success) {
      const fieldErrors: FormErrors = {};
      result.error.issues.forEach((issue) => {
        const field = String(issue.path[0]);
        fieldErrors[field] = issue.message;
      });
      setErrors(fieldErrors);
      return false;
    }

    if (!formData.lat || !formData.lng) {
      setErrors((prev) => ({
        ...prev,
        address: "Please select an address from the suggestions",
      }));
      return false;
    }

    return true;
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!validateForm()) return;

    setIsSubmitting(true);
    setSubmitStatus("idle");

    try {
      const response = await fetch("/api/members", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          ...formData,
          lat: formData.lat!,
          lng: formData.lng!,
        }),
      });

      const result = await response.json();

      if (!response.ok) {
        throw new Error(result.error || "Registration failed");
      }

      setSubmitStatus("success");
      setSubmitMessage(
        "Registration successful! Your profile is pending approval by an admin.",
      );

      setTimeout(() => {
        router.push("/");
      }, 3000);
    } catch (error: unknown) {
      setSubmitStatus("error");
      setSubmitMessage(
        error instanceof Error
          ? error.message
          : "Something went wrong. Please try again.",
      );
    } finally {
      setIsSubmitting(false);
    }
  };

  return (
    <div className="min-h-screen bg-gray-50 py-12 px-4">
      <div className="max-w-2xl mx-auto">
        {/* Header */}
        <div className="text-center mb-8">
          <h1 className="text-3xl font-bold text-gray-900">
            Join ACM Directory
          </h1>
          <p className="mt-2 text-gray-600">
            Register to be part of the ACM member directory
          </p>
        </div>

        {/* Success Message */}
        {submitStatus === "success" && (
          <div className="mb-6 p-4 bg-green-50 border border-green-200 rounded-lg">
            <p className="text-green-800 text-center">{submitMessage}</p>
            <p className="text-green-600 text-center text-sm mt-1">
              Redirecting you to the home page...
            </p>
          </div>
        )}

        {/* Error Message */}
        {submitStatus === "error" && (
          <div className="mb-6 p-4 bg-red-50 border border-red-200 rounded-lg">
            <p className="text-red-800 text-center">{submitMessage}</p>
          </div>
        )}

        {/* Form */}
        <form
          onSubmit={handleSubmit}
          className="bg-white shadow-sm rounded-xl p-8 space-y-6"
        >
          {/* Full Name */}
          {/* First Name and Last Name */}
          <div className="grid grid-cols-2 gap-4">
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-1">
                First Name <span className="text-red-500">*</span>
              </label>
              <input
                type="text"
                name="firstName"
                value={formData.firstName}
                onChange={handleChange}
                placeholder="e.g. John"
                className="w-full px-4 py-2.5 border border-gray-300 rounded-lg
                 focus:outline-none focus:ring-2 focus:ring-green-500
                 focus:border-transparent text-gray-900"
              />
              {errors.firstName && (
                <p className="mt-1 text-sm text-red-600">{errors.firstName}</p>
              )}
            </div>

            <div>
              <label className="block text-sm font-medium text-gray-700 mb-1">
                Last Name <span className="text-red-500">*</span>
              </label>
              <input
                type="text"
                name="lastName"
                value={formData.lastName}
                onChange={handleChange}
                placeholder="e.g. Adeyemi"
                className="w-full px-4 py-2.5 border border-gray-300 rounded-lg
                 focus:outline-none focus:ring-2 focus:ring-green-500
                 focus:border-transparent text-gray-900"
              />
              {errors.lastName && (
                <p className="mt-1 text-sm text-red-600">{errors.lastName}</p>
              )}
            </div>
          </div>

          {/* Email */}
          <div>
            <label className="block text-sm font-medium text-gray-700 mb-1">
              Email Address <span className="text-gray-400">(optional)</span>
            </label>
            <input
              type="email"
              name="email"
              value={formData.email}
              onChange={handleChange}
              placeholder="e.g. john@gmail.com"
              className="w-full px-4 py-2.5 border border-gray-300 rounded-lg
                         focus:outline-none focus:ring-2 focus:ring-green-500
                         focus:border-transparent text-gray-900"
            />
            {errors.email && (
              <p className="mt-1 text-sm text-red-600">{errors.email}</p>
            )}
          </div>

          {/* Phone Number */}
          <div>
            <label className="block text-sm font-medium text-gray-700 mb-1">
              Phone Number <span className="text-red-500">*</span>
            </label>
            <input
              type="tel"
              name="phoneNumber"
              value={formData.phoneNumber}
              onChange={handleChange}
              placeholder="e.g. +2348012345678"
              className="w-full px-4 py-2.5 border border-gray-300 rounded-lg
                         focus:outline-none focus:ring-2 focus:ring-green-500
                         focus:border-transparent text-gray-900"
            />
            <p className="mt-1 text-xs text-gray-500">
              Include your country code e.g. +234 for Nigeria
            </p>
            {errors.phoneNumber && (
              <p className="mt-1 text-sm text-red-600">{errors.phoneNumber}</p>
            )}
          </div>

          {/* Department — Custom Dropdown */}
          <div className="relative">
            <label className="block text-sm font-medium text-gray-700 mb-1">
              Department <span className="text-red-500">*</span>
            </label>
            <button
              type="button"
              onClick={() =>
                setOpenDropdown(
                  openDropdown === "department" ? null : "department",
                )
              }
              className="w-full px-4 py-2.5 border border-gray-300 rounded-lg
                         focus:outline-none focus:ring-2 focus:ring-green-500
                         focus:border-transparent bg-white text-left text-gray-900
                         flex justify-between items-center"
            >
              <span
                className={
                  formData.department ? "text-gray-900" : "text-gray-400"
                }
              >
                {formData.department || "Select a department"}
              </span>
              <span className="text-gray-400 text-xs">▼</span>
            </button>
            {openDropdown === "department" && (
              <ul
                className="absolute z-20 w-full bg-white border border-gray-200
                             rounded-lg shadow-lg mt-1 max-h-48 overflow-y-auto"
              >
                {DEPARTMENTS.map((dept) => (
                  <li
                    key={dept}
                    onClick={() => {
                      setFormData((prev) => ({ ...prev, department: dept }));
                      setOpenDropdown(null);
                      if (errors.department) {
                        setErrors((prev) => ({ ...prev, department: "" }));
                      }
                    }}
                    className={`px-4 py-2.5 cursor-pointer text-sm border-b
                                border-gray-100 last:border-b-0
                                ${
                                  formData.department === dept
                                    ? "bg-green-500 text-white"
                                    : "text-gray-700 hover:bg-green-50 hover:text-green-800"
                                }`}
                  >
                    {dept}
                  </li>
                ))}
              </ul>
            )}
            {errors.department && (
              <p className="mt-1 text-sm text-red-600">{errors.department}</p>
            )}
          </div>

          {/* Role — Custom Dropdown */}
          <div className="relative">
            <label className="block text-sm font-medium text-gray-700 mb-1">
              Role <span className="text-red-500">*</span>
            </label>
            <button
              type="button"
              onClick={() =>
                setOpenDropdown(openDropdown === "role" ? null : "role")
              }
              className="w-full px-4 py-2.5 border border-gray-300 rounded-lg
                         focus:outline-none focus:ring-2 focus:ring-green-500
                         focus:border-transparent bg-white text-left text-gray-900
                         flex justify-between items-center"
            >
              <span className="capitalize text-gray-900">
                {formData.role || "Select a role"}
              </span>
              <span className="text-gray-400 text-xs">▼</span>
            </button>
            {openDropdown === "role" && (
              <ul
                className="absolute z-20 w-full bg-white border border-gray-200
                             rounded-lg shadow-lg mt-1 overflow-y-auto"
              >
                {["member", "deacon", "elder", "pastor"].map((role) => (
                  <li
                    key={role}
                    onClick={() => {
                      setFormData((prev) => ({ ...prev, role }));
                      setOpenDropdown(null);
                      if (errors.role) {
                        setErrors((prev) => ({ ...prev, role: "" }));
                      }
                    }}
                    className={`px-4 py-2.5 cursor-pointer text-sm border-b
                                border-gray-100 last:border-b-0 capitalize
                                ${
                                  formData.role === role
                                    ? "bg-green-500 text-white"
                                    : "text-gray-700 hover:bg-green-50 hover:text-green-800"
                                }`}
                  >
                    {role}
                  </li>
                ))}
              </ul>
            )}
            {errors.role && (
              <p className="mt-1 text-sm text-red-600">{errors.role}</p>
            )}
          </div>

          {/* Address with OpenStreetMap Autocomplete */}
          <div className="relative">
            <label className="block text-sm font-medium text-gray-700 mb-1">
              Home Address <span className="text-red-500">*</span>
            </label>
            <input
              type="text"
              name="address"
              value={formData.address}
              onChange={handleAddressChange}
              placeholder="Start typing your address..."
              autoComplete="off"
              className="w-full px-4 py-2.5 border border-gray-300 rounded-lg
                         focus:outline-none focus:ring-2 focus:ring-green-500
                         focus:border-transparent text-gray-900"
            />
            {isSearchingAddress && (
              <p className="mt-1 text-xs text-gray-500">Searching...</p>
            )}
            {addressSuggestions.length > 0 && (
              <ul
                className="absolute z-10 w-full bg-white border border-gray-200
                             rounded-lg shadow-lg mt-1 max-h-48 overflow-y-auto"
              >
                {addressSuggestions.map((result, index) => (
                  <li
                    key={index}
                    onClick={() => handleAddressSelect(result)}
                    className="px-4 py-2.5 hover:bg-green-50 hover:text-green-800
                               cursor-pointer text-sm text-gray-700 border-b
                               border-gray-100 last:border-b-0"
                  >
                    {result.display_name}
                  </li>
                ))}
              </ul>
            )}
            <p className="mt-1 text-xs text-gray-500">
              Select from the dropdown to set your location on the map
            </p>
            {errors.address && (
              <p className="mt-1 text-sm text-red-600">{errors.address}</p>
            )}
            {formData.lat && formData.lng && (
              <p className="mt-1 text-xs text-green-600">
                ✓ Location set: {formData.lat.toFixed(4)},{" "}
                {formData.lng.toFixed(4)}
              </p>
            )}
          </div>

          {/* Avatar URL */}
          <div>
            <label className="block text-sm font-medium text-gray-700 mb-1">
              Profile Photo URL{" "}
              <span className="text-gray-400">(optional)</span>
            </label>
            <input
              type="url"
              name="avatarUrl"
              value={formData.avatarUrl}
              onChange={handleChange}
              placeholder="e.g. https://example.com/photo.jpg"
              className="w-full px-4 py-2.5 border border-gray-300 rounded-lg
                         focus:outline-none focus:ring-2 focus:ring-green-500
                         focus:border-transparent text-gray-900"
            />
            {errors.avatarUrl && (
              <p className="mt-1 text-sm text-red-600">{errors.avatarUrl}</p>
            )}
          </div>

          {/* Submit Button */}
          <button
            type="submit"
            disabled={isSubmitting}
            className="w-full py-3 px-6 bg-green-500 text-white font-medium
                       rounded-lg hover:bg-green-700 focus:outline-none
                       focus:ring-2 focus:ring-green-500 focus:ring-offset-2
                       disabled:opacity-50 disabled:cursor-not-allowed
                       transition-colors duration-200"
          >
            {isSubmitting ? "Submitting..." : "Register"}
          </button>
        </form>
      </div>
    </div>
  );
}
