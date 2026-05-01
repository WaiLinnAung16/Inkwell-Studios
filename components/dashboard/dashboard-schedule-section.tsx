"use client"

import { useMemo, useState } from "react"

import { Badge } from "@/components/ui/badge"
import {
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
} from "@/components/ui/card"

export type ScheduleSlotStatus = "available" | "booked" | "waitlist"

export type ScheduleSlot = {
  id: string
  dateKey: string
  dateLabel: string
  weekdayLabel: string
  timeLabel: string
  status: ScheduleSlotStatus
}

export type ScheduleSummary = {
  available: number
  booked: number
  waitlist: number
}

function statusBadgeClassName(status: ScheduleSlotStatus) {
  if (status === "available") {
    return "border-emerald-700 bg-emerald-900/30 text-emerald-300"
  }

  if (status === "waitlist") {
    return "border-amber-700 bg-amber-900/30 text-amber-300"
  }

  return "border-zinc-600 bg-zinc-900 text-zinc-300"
}

const selectClassName =
  "w-full rounded-md border border-border bg-background px-3 py-2 text-sm text-foreground outline-none focus:border-primary"

export function DashboardScheduleSection({
  slots,
  summary,
}: {
  slots: ScheduleSlot[]
  summary: ScheduleSummary
}) {
  const [statusFilter, setStatusFilter] = useState<ScheduleSlotStatus | "all">("all")
  const [dateKeyFilter, setDateKeyFilter] = useState<string>("")

  const dateOptions = useMemo(() => {
    const map = new Map<string, string>()
    for (const slot of slots) {
      if (!map.has(slot.dateKey)) {
        map.set(slot.dateKey, slot.dateLabel)
      }
    }
    return [...map.entries()].sort(([a], [b]) => a.localeCompare(b))
  }, [slots])

  const filteredSlots = useMemo(() => {
    return slots.filter((slot) => {
      if (statusFilter !== "all" && slot.status !== statusFilter) {
        return false
      }
      if (dateKeyFilter && slot.dateKey !== dateKeyFilter) {
        return false
      }
      return true
    })
  }, [slots, statusFilter, dateKeyFilter])

  return (
    <section>
      <Card>
        <CardHeader className="gap-3">
          <CardTitle className="text-xl font-bold tracking-[0.06em] uppercase">
            Schedule (Next 2 Weeks)
          </CardTitle>
          <CardDescription>
            Review open and busy windows before choosing a session. Filter by status or date to
            find a slot quickly.
          </CardDescription>
          <div className="flex flex-wrap gap-2">
            <Badge className={statusBadgeClassName("available")}>
              Available: {summary.available}
            </Badge>
            <Badge className={statusBadgeClassName("booked")}>
              Booked: {summary.booked}
            </Badge>
            <Badge className={statusBadgeClassName("waitlist")}>
              Waitlist: {summary.waitlist}
            </Badge>
          </div>
        </CardHeader>
        <CardContent className="space-y-4">
          <div className="flex flex-col gap-3 sm:flex-row sm:flex-wrap sm:items-end">
            <label className="min-w-[160px] flex-1 space-y-2 text-sm">
              <span className="font-medium">Status</span>
              <select
                value={statusFilter}
                onChange={(event) =>
                  setStatusFilter(event.target.value as ScheduleSlotStatus | "all")
                }
                className={selectClassName}
                aria-label="Filter by slot status"
              >
                <option value="all">All statuses</option>
                <option value="available">Available</option>
                <option value="booked">Booked</option>
                <option value="waitlist">Waitlist</option>
              </select>
            </label>
            <label className="min-w-[200px] flex-1 space-y-2 text-sm">
              <span className="font-medium">Date</span>
              <select
                value={dateKeyFilter}
                onChange={(event) => setDateKeyFilter(event.target.value)}
                className={selectClassName}
                aria-label="Filter by date"
              >
                <option value="">All dates</option>
                {dateOptions.map(([dateKey, dateLabel]) => (
                  <option key={dateKey} value={dateKey}>
                    {dateLabel}
                  </option>
                ))}
              </select>
            </label>
            <p className="text-xs text-muted-foreground sm:pb-2 sm:ml-auto">
              Showing {filteredSlots.length} of {slots.length} slots
            </p>
          </div>

          {filteredSlots.length === 0 ? (
            <p className="rounded-lg border border-border/80 bg-muted/20 px-4 py-6 text-center text-sm text-muted-foreground">
              No slots match your filters. Try clearing the status or date filter.
            </p>
          ) : (
            <div className="grid gap-3 sm:grid-cols-2 xl:grid-cols-3">
              {filteredSlots.map((slot) => (
                <Card key={slot.id} className="border-border/80 bg-card/60">
                  <CardContent className="flex items-center justify-between gap-4 p-4">
                    <div className="space-y-1">
                      <p className="text-sm font-semibold">{slot.dateLabel}</p>
                      <p className="text-xs uppercase tracking-wide text-muted-foreground">
                        {slot.weekdayLabel} - {slot.timeLabel}
                      </p>
                    </div>
                    <Badge className={statusBadgeClassName(slot.status)}>{slot.status}</Badge>
                  </CardContent>
                </Card>
              ))}
            </div>
          )}
        </CardContent>
      </Card>
    </section>
  )
}
