import { clerkMiddleware, createRouteMatcher } from "@clerk/nextjs/server"
import { NextResponse } from "next/server"

import { COOKIE_NAME, verifyDemoSessionToken } from "@/lib/demo-session"

const isProtectedRoute = createRouteMatcher(["/dashboard(.*)"])

export default clerkMiddleware(async (auth, req) => {
  if (!isProtectedRoute(req)) {
    return NextResponse.next()
  }

  const demoCookie = req.cookies.get(COOKIE_NAME)?.value
  if (demoCookie) {
    const session = await verifyDemoSessionToken(demoCookie)
    if (session) {
      return NextResponse.next()
    }
  }

  await auth.protect()
})

export const config = {
  matcher: [
    "/((?!_next|[^?]*\\.(?:html?|css|js(?!on)|jpe?g|webp|png|gif|svg|ttf|woff2?|ico|csv|docx?|xlsx?|zip|webmanifest)).*)",
    "/(api|trpc)(.*)",
  ],
}
