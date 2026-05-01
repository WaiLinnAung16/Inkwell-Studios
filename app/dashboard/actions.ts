"use server"

import { redirect } from "next/navigation"

import { getPortalUser } from "@/lib/portal-auth"

export async function ensurePortalUserForBooking() {
  const user = await getPortalUser()
  if (!user) {
    redirect("/")
  }
  return user
}
