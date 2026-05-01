import { auth, currentUser } from "@clerk/nextjs/server"
import { cookies } from "next/headers"

import { COOKIE_NAME, verifyDemoSessionToken } from "@/lib/demo-session"

export type PortalUser =
  | { kind: "clerk"; userId: string; primaryEmail: string | undefined }
  | { kind: "demo"; email: string }

export async function getPortalUser(): Promise<PortalUser | null> {
  const { userId } = await auth()
  if (userId) {
    const user = await currentUser()
    const primaryEmail =
      user?.emailAddresses[0]?.emailAddress?.toLowerCase() ?? undefined
    return { kind: "clerk", userId, primaryEmail }
  }

  const jar = await cookies()
  const raw = jar.get(COOKIE_NAME)?.value
  if (!raw) return null

  const demo = await verifyDemoSessionToken(raw)
  if (!demo) return null
  return { kind: "demo", email: demo.email }
}
