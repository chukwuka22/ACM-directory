import Link from "next/link";
import Image from "next/image";

import EventsSection from "@/components/Events/EventsSection"
import { FaLocationArrow } from "react-icons/fa";

export default function HomePage() {
  return (
    <div className="min-h-screen bg-white">
      {/* ── Navigation ── */}
      <nav className="bg-white border-b border-gray-100 px-6 py-4">
        <div className="max-w-6xl mx-auto flex items-center justify-between">
          <div className="flex items-center gap-2">
            <img
              src="/acmlg.png"
              alt="ACM logo"
              className="w-8 h-8 rounded-full object-cover"
            />
            <span className="font-bold text-gray-900 text-lg">
              ACM Member Directory
            </span>
          </div>
          <div className="flex items-center gap-4">
            <Link
              href="/directory"
              className="text-sm text-gray-600 hover:text-gray-900 transition-colors"
            >
              Directory
            </Link>
            <Link
              href="/register"
              className="px-4 py-2 bg-green-500 text-white text-sm font-medium
                         rounded-lg hover:bg-green-600 transition-colors"
            >
              Register
            </Link>
            <Link
              href="/admin"
              className="text-sm text-gray-400 hover:text-gray-600 transition-colors"
            >
              Admin
            </Link>
          </div>
        </div>
      </nav>

      {/* ── Hero Section ── */}
      <section className="bg-gradient-to-b from-green-50 to-white px-6 py-24">
        <div className="max-w-4xl mx-auto text-center">
          <div
            className="inline-flex items-center gap-2 bg-green-100 text-green-700
                          px-4 py-1.5 rounded-full text-sm font-medium mb-6"
          >
            <img
              src="/acmlg.png"
              alt="ACM logo"
              className="w-4 h-4 rounded-full object-cover"
            />
            <span>ACM Member Directory</span>
          </div>

          <h1 className="text-5xl font-bold text-gray-900 leading-tight mb-6">
            Stay Connected With
            <span className="text-green-500"> Your ACM Family</span>
          </h1>
          <p className="text-xl text-gray-500 mb-10 max-w-2xl mx-auto">
            Find, connect, and stay in touch with fellow ACM members. View their
            location on the map, call or WhatsApp them directly.
          </p>
          <div className="flex items-center justify-center gap-4 flex-wrap">
            <Link
              href="/directory"
              className="px-8 py-3.5 bg-green-500 text-white font-medium
                         rounded-xl hover:bg-green-600 transition-colors
                         text-lg shadow-lg shadow-green-200"
            >
              View Directory
            </Link>
            <Link
              href="/register"
              className="px-8 py-3.5 border-2 border-gray-200 text-gray-700
                         font-medium rounded-xl hover:border-green-300
                         hover:text-green-600 transition-colors text-lg"
            >
              Join the Directory
            </Link>
          </div>
        </div>
      </section>

      {/* ── Stats Section ── */}
      <section className="px-6 py-16 bg-white">
        <div className="max-w-4xl mx-auto">
          <div className="grid grid-cols-3 gap-8 text-center">
            <div className="flex flex-col items-center">
              <p className="text-4xl font-bold text-green-500">
                <FaLocationArrow />
              </p>
              <p className="text-lg font-semibold text-gray-900 mt-2">
                Interactive Map
              </p>
              <p className="text-sm text-gray-500 mt-1">
                See where every member lives on a live map
              </p>
            </div>
            <div>
              <p className="text-4xl font-bold text-green-500">💬</p>
              <p className="text-lg font-semibold text-gray-900 mt-2">
                Direct Contact
              </p>
              <p className="text-sm text-gray-500 mt-1">
                Call or WhatsApp any member with one tap
              </p>
            </div>
            <div>
              <p className="text-4xl font-bold text-green-500">🔒</p>
              <p className="text-lg font-semibold text-gray-900 mt-2">
                Admin Protected
              </p>
              <p className="text-sm text-gray-500 mt-1">
                All members are approved by admin before appearing
              </p>
            </div>
          </div>
        </div>
      </section>

      {/* ── Features Section ── */}
     {/* ── ACM Events Section ── */}
      <section className="px-6 py-16 bg-gray-50">
        <div className="max-w-5xl mx-auto">
          <div className="text-center mb-12">
            <h2 className="text-3xl font-bold text-gray-900">ACM Events</h2>
            <p className="text-gray-500 mt-2">
              Stay updated with the latest events from ACM
            </p>
          </div>
          <EventsSection />
        </div>
      </section>

      {/* ── How It Works Section ── */}
      <section className="px-6 py-16 bg-white">
        <div className="max-w-4xl mx-auto">
          <h2 className="text-3xl font-bold text-gray-900 text-center mb-12">
            How It Works
          </h2>
          <div className="grid md:grid-cols-3 gap-8">
            <div className="text-center">
              <div
                className="w-12 h-12 bg-green-500 rounded-full flex items-center
                              justify-center mx-auto mb-4"
              >
                <span className="text-white font-bold">1</span>
              </div>
              <h3 className="font-semibold text-gray-900 mb-2">Register</h3>
              <p className="text-sm text-gray-500">
                Fill in your details and address on the registration form. Your
                profile is submitted for admin approval.
              </p>
            </div>
            <div className="text-center">
              <div
                className="w-12 h-12 bg-green-500 rounded-full flex items-center
                              justify-center mx-auto mb-4"
              >
                <span className="text-white font-bold">2</span>
              </div>
              <h3 className="font-semibold text-gray-900 mb-2">Get Approved</h3>
              <p className="text-sm text-gray-500">
                The admin reviews your registration and approves it. You will
                then appear in the directory and on the map.
              </p>
            </div>
            <div className="text-center">
              <div
                className="w-12 h-12 bg-green-500 rounded-full flex items-center
                              justify-center mx-auto mb-4"
              >
                <span className="text-white font-bold">3</span>
              </div>
              <h3 className="font-semibold text-gray-900 mb-2">Connect</h3>
              <p className="text-sm text-gray-500">
                Browse the directory, find fellow members on the map, and
                connect via WhatsApp or phone call.
              </p>
            </div>
          </div>
        </div>
      </section>

      {/* ── CTA Section ── */}
      <section className="px-6 py-16 bg-green-900">
        <div className="max-w-2xl mx-auto text-center">
          <h2 className="text-3xl font-bold text-white mb-4">
            Ready to Join ACM Directory?
          </h2>
          <p className="text-green-100 mb-8">
            Register today and become part of the ACM community directory.
          </p>
          <Link
            href="/register"
            className="px-8 py-3.5 bg-white text-green-600 font-semibold
                       rounded-xl hover:bg-green-50 transition-colors text-lg"
          >
            Register Now
          </Link>
        </div>
      </section>

      {/* ── Footer ── */}
      <footer className="bg-gray-900 px-6 py-8">
        <div className="max-w-4xl mx-auto flex items-center justify-between flex-wrap gap-4">
          <div className="flex items-center gap-2">
            <img
              src="/acmlg.png"
              alt="ACM logo"
              className="w-6 h-6 rounded-full object-cover"
            />
            <span className="text-white font-semibold">
              ACM Member Directory
            </span>
          </div>
          <div className="flex gap-6">
            <Link
              href="/directory"
              className="text-gray-400 text-sm hover:text-white"
            >
              Directory
            </Link>
            <Link
              href="/register"
              className="text-gray-400 text-sm hover:text-white"
            >
              Register
            </Link>
            <Link
              href="/admin"
              className="text-gray-400 text-sm hover:text-white"
            >
              Admin
            </Link>
          </div>
          <p className="text-gray-500 text-sm">
            © 2026 ACM Member Directory. All rights reserved.{" "}
          </p>
        </div>
      </footer>
    </div>
  );
}
