"use client"

import { useMemo } from "react"
import { usePathname, useRouter, useSearchParams } from "next/navigation"

import { Button } from "@/components/ui/button"
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card"

export function BookingFeedbackDialog() {
  const router = useRouter()
  const pathname = usePathname()
  const searchParams = useSearchParams()

  const bookingState = searchParams.get("booking")
  const bookingMessage = searchParams.get("message")

  const isOpen = bookingState === "success"
  const message = useMemo(
    () => bookingMessage ?? "Booking request submitted successfully.",
    [bookingMessage]
  )

  if (!isOpen) {
    return null
  }

  function closeDialog() {
    const nextParams = new URLSearchParams(searchParams.toString())
    nextParams.delete("booking")
    nextParams.delete("message")

    const query = nextParams.toString()
    router.replace(query ? `${pathname}?${query}` : pathname)
  }

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/70 p-4">
      <Card className="w-full max-w-md border-emerald-700">
        <CardHeader>
          <CardTitle className="text-xl">Booking Submitted</CardTitle>
        </CardHeader>
        <CardContent className="space-y-4">
          <p className="text-sm text-muted-foreground">{message}</p>
          <div className="flex justify-end">
            <Button onClick={closeDialog}>Okay</Button>
          </div>
        </CardContent>
      </Card>
    </div>
  )
}
