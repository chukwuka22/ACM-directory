import { auth } from "@/auth"
import { NextResponse } from "next/server"

export default auth((req) => {
  const isLoggedIn = !!req.auth
  // !! converts a value to boolean
  // req.auth exists if the user is logged in, null if not

  const isAdminPage = req.nextUrl.pathname.startsWith("/admin/")
  // Check if the user is trying to visit any page under /admin/
  // Note: /admin/ with a slash — this excludes the login page at /admin

  const isLoginPage = req.nextUrl.pathname === "/admin"
  // Check if the user is on the login page exactly

  if (isAdminPage && !isLoggedIn) {
    // User is trying to access a protected admin page but is not logged in
    // Redirect them to the login page
    return NextResponse.redirect(new URL("/admin", req.url))
  }

  if (isLoginPage && isLoggedIn) {
    // User is already logged in but visiting the login page
    // Redirect them to the dashboard — no need to log in again
    return NextResponse.redirect(new URL("/admin/dashboard", req.url))
  }

  // Otherwise — let the request through normally
  return NextResponse.next()
})

export const config = {
  // This tells Next.js which routes the middleware should run on.
  // We only run it on admin routes — no need to run on every page.
  matcher: ["/admin", "/admin/:path*"],
}