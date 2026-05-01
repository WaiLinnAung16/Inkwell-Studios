import { NextResponse } from "next/server"

import {
  COOKIE_NAME,
  createDemoSessionToken,
  demoCredentialsMatch,
} from "@/lib/demo-session"

const MAX_AGE_SEC = 60 * 60 * 24 * 7

export async function POST(request: Request) {
  let body: unknown
  try {
    body = await request.json()
  } catch {
    return NextResponse.json({ error: "Invalid JSON" }, { status: 400 })
  }

  if (
    typeof body !== "object" ||
    body === null ||
    typeof (body as { email?: unknown }).email !== "string" ||
    typeof (body as { password?: unknown }).password !== "string"
  ) {
    return NextResponse.json(
      { error: "Email and password are required" },
      { status: 400 }
    )
  }

  const { email, password } = body as { email: string; password: string }

  if (!demoCredentialsMatch(email, password)) {
    return NextResponse.json({ error: "Invalid email or password" }, { status: 401 })
  }

  const token = await createDemoSessionToken(email, MAX_AGE_SEC)
  const res = NextResponse.json({ ok: true })
  res.cookies.set(COOKIE_NAME, token, {
    httpOnly: true,
    sameSite: "lax",
    path: "/",
    maxAge: MAX_AGE_SEC,
    secure: process.env.NODE_ENV === "production",
  })
  return res
}
