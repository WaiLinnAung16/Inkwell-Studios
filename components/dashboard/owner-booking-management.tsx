"use client"

import { useMemo, useState } from "react"

import { Badge } from "@/components/ui/badge"
import { Button } from "@/components/ui/button"
import {
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
} from "@/components/ui/card"

export type OwnerBookingSubmission = {
  id: string
  client: string
  designId: string
  status: "pending" | "confirmed" | "waitlist"
}

type FlashDesignRef = { id: string; name: string }

function bookingStatusBadgeClassName(status: string) {
  if (status === "confirmed") {
    return "border-emerald-700 bg-emerald-900/30 text-emerald-300"
  }

  if (status === "waitlist") {
    return "border-amber-700 bg-amber-900/30 text-amber-300"
  }

  return "border-blue-700 bg-blue-900/30 text-blue-300"
}

type Props = {
  initialSubmissions: OwnerBookingSubmission[]
  flashDesigns: FlashDesignRef[]
}

export function OwnerBookingManagement({
  initialSubmissions,
  flashDesigns,
}: Props) {
  const [submissions, setSubmissions] = useState(initialSubmissions)

  const designNameById = useMemo(() => {
    const map = new Map<string, string>()
    flashDesigns.forEach((d) => map.set(d.id, d.name))
    return map
  }, [flashDesigns])

  const pending = submissions.filter((s) => s.status === "pending")

  function confirmBooking(id: string) {
    setSubmissions((prev) =>
      prev.map((s) => (s.id === id ? { ...s, status: "confirmed" as const } : s))
    )
  }

  function cancelBooking(id: string) {
    setSubmissions((prev) => prev.filter((s) => s.id !== id))
  }

  return (
    <div className="space-y-4">
      <Card className="border-border/80">
        <CardHeader>
          <CardTitle className="text-base">Confirm booking requests</CardTitle>
          <CardDescription>
            Approve pending submissions from portal users. Demo view updates locally until a
            backend is wired up.
          </CardDescription>
        </CardHeader>
        <CardContent className="space-y-3">
          {pending.length === 0 ? (
            <p className="text-sm text-muted-foreground">
              No pending requests. New submissions from the booking form will appear here.
            </p>
          ) : (
            pending.map((submission) => (
              <div
                key={submission.id}
                className="flex flex-wrap items-center justify-between gap-3 rounded-md border border-border/80 p-3"
              >
                <div className="space-y-1">
                  <p className="text-sm font-medium">{submission.client}</p>
                  <p className="text-xs text-muted-foreground">
                    {submission.designId}
                    {designNameById.get(submission.designId)
                      ? ` — ${designNameById.get(submission.designId)}`
                      : null}
                  </p>
                  <Badge className={bookingStatusBadgeClassName(submission.status)}>
                    {submission.status}
                  </Badge>
                </div>
                <div className="flex flex-wrap items-center gap-2">
                  <Button
                    type="button"
                    variant="outline"
                    size="sm"
                    onClick={() => cancelBooking(submission.id)}
                  >
                    Cancel booking
                  </Button>
                  <Button type="button" size="sm" onClick={() => confirmBooking(submission.id)}>
                    Confirm booking
                  </Button>
                </div>
              </div>
            ))
          )}
        </CardContent>
      </Card>

      <Card className="border-border/80">
        <CardHeader>
          <CardTitle className="text-base">Recent Form Submissions</CardTitle>
          <CardDescription>
            Quick review queue for incoming booking requests.
          </CardDescription>
        </CardHeader>
        <CardContent className="space-y-2">
          {submissions.map((submission) => (
            <div
              key={submission.id}
              className="flex flex-wrap items-center justify-between gap-2 rounded-md border border-border/80 p-3"
            >
              <p className="text-sm">
                {submission.client} - {submission.designId}
              </p>
              <Badge className={bookingStatusBadgeClassName(submission.status)}>
                {submission.status}
              </Badge>
            </div>
          ))}
        </CardContent>
      </Card>
    </div>
  )
}
