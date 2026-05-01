"use client"

import { UserButton } from "@clerk/nextjs"
import { useRouter } from "next/navigation"
import { useState } from "react"

import { Button } from "@/components/ui/button"

type DashboardAuthControlsProps =
  | { variant: "clerk" }
  | { variant: "demo"; email: string }

export function DashboardAuthControls(props: DashboardAuthControlsProps) {
  const router = useRouter()
  const [pending, setPending] = useState(false)

  if (props.variant === "clerk") {
    return <UserButton />
  }

  async function logout() {
    setPending(true)
    try {
      await fetch("/api/demo-auth/logout", { method: "POST" })
      router.push("/")
      router.refresh()
    } finally {
      setPending(false)
    }
  }

  return (
    <div className="flex flex-wrap items-center gap-2">
      <span className="max-w-[200px] truncate text-xs text-muted-foreground sm:max-w-xs">
        {props.email}
      </span>
      <Button
        type="button"
        variant="secondary"
        size="sm"
        disabled={pending}
        onClick={() => void logout()}
      >
        {pending ? "Signing out…" : "Log out"}
      </Button>
    </div>
  )
}
