import Image from "next/image"
import { redirect } from "next/navigation"

import { Badge } from "@/components/ui/badge"
import { Button } from "@/components/ui/button"
import { BookingFeedbackDialog } from "@/components/dashboard/booking-feedback-dialog"
import { OwnerBookingManagement } from "@/components/dashboard/owner-booking-management"
import { DashboardAuthControls } from "@/components/dashboard/dashboard-auth-controls"
import { DashboardScheduleSection } from "@/components/dashboard/dashboard-schedule-section"
import { DashboardShell } from "@/components/dashboard/dashboard-shell"
import { ensurePortalUserForBooking } from "@/app/dashboard/actions"
import { getPortalUser } from "@/lib/portal-auth"
import {
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
} from "@/components/ui/card"

type FlashDesign = {
  id: string
  name: string
  style: string
  placement: string
  session: string
  imageSrc?: string
}

type SlotStatus = "available" | "booked" | "waitlist"

type AvailabilitySlot = {
  id: string
  dateKey: string
  dateLabel: string
  weekdayLabel: string
  timeLabel: string
  status: SlotStatus
}

type DashboardPageSearchParams = {
  booking?: string
  message?: string
  view?: string
}

type DashboardView = "flash" | "booking" | "schedule" | "owner"

const flashDesigns: FlashDesign[] = [
  {
    id: "FL-001",
    name: "Midnight Panther",
    style: "Neo-traditional",
    placement: "Forearm",
    session: "2.5 hours",
    imageSrc: "/images/image-1.jpg",
  },
  {
    id: "FL-002",
    name: "Dagger Bloom",
    style: "Blackwork",
    placement: "Outer bicep",
    session: "2 hours",
    imageSrc: "/images/image-2.jpg",
  },
  {
    id: "FL-003",
    name: "Sacred Serpent",
    style: "Fine line",
    placement: "Rib panel",
    session: "3 hours",
    imageSrc: "/images/image-3.jpg",
  },
  {
    id: "FL-004",
    name: "Crown Raven",
    style: "Illustrative",
    placement: "Shoulder",
    session: "2 hours",
    imageSrc: "/images/image-4.jpg",
  },
  {
    id: "FL-005",
    name: "Iron Compass",
    style: "American traditional",
    placement: "Calf",
    session: "2.5 hours",
    imageSrc: "/images/image-5.jpg",
  },
  {
    id: "FL-006",
    name: "Ghost Orchid",
    style: "Dotwork",
    placement: "Upper thigh",
    session: "3 hours",
    imageSrc: "/images/image-6.jpg",
  },
]

const SLOT_TIMES = ["11:00 AM", "2:00 PM", "5:00 PM"]
const mockPortalUsers = 27
const mockBookingSubmissions = [
  {
    id: "BK-101",
    client: "Ari Stone",
    designId: "FL-001",
    status: "pending" as const,
  },
  {
    id: "BK-102",
    client: "Kai Monroe",
    designId: "FL-004",
    status: "confirmed" as const,
  },
  {
    id: "BK-103",
    client: "Lena Cruz",
    designId: "FL-003",
    status: "waitlist" as const,
  },
  {
    id: "BK-104",
    client: "Noah Lin",
    designId: "FL-006",
    status: "pending" as const,
  },
]

function formatSlotDateParts(date: Date) {
  return {
    dateLabel: date.toLocaleDateString("en-US", {
      month: "short",
      day: "numeric",
      year: "numeric",
    }),
    weekdayLabel: date.toLocaleDateString("en-US", {
      weekday: "short",
    }),
  }
}

function getSlotStatus(dayIndex: number, timeIndex: number): SlotStatus {
  const pattern = (dayIndex + timeIndex) % 5

  if (pattern === 0 || pattern === 3) {
    return "available"
  }

  if (pattern === 1) {
    return "waitlist"
  }

  return "booked"
}

function getTwoWeekAvailability(): AvailabilitySlot[] {
  const today = new Date()
  const slots: AvailabilitySlot[] = []

  for (let dayOffset = 0; dayOffset < 14; dayOffset += 1) {
    const slotDate = new Date(today)
    slotDate.setDate(today.getDate() + dayOffset)

    const { dateLabel, weekdayLabel } = formatSlotDateParts(slotDate)

    const dateKey = slotDate.toISOString().slice(0, 10)

    SLOT_TIMES.forEach((timeLabel, timeIndex) => {
      slots.push({
        id: `${dateKey}-${timeLabel}`,
        dateKey,
        dateLabel,
        weekdayLabel,
        timeLabel,
        status: getSlotStatus(dayOffset, timeIndex),
      })
    })
  }

  return slots
}

function getActiveView(
  viewParam: string | undefined,
  isOwner: boolean
): DashboardView {
  const safeView =
    viewParam === "flash" ||
    viewParam === "booking" ||
    viewParam === "schedule" ||
    viewParam === "owner"
      ? viewParam
      : "flash"

  if (safeView === "owner" && !isOwner) {
    return "flash"
  }

  return safeView
}

export default async function DashboardPage({
  searchParams,
}: {
  searchParams?: Promise<DashboardPageSearchParams>
}) {
  const portal = await getPortalUser()

  if (!portal) {
    redirect("/")
  }

  const resolvedSearchParams = (await searchParams) ?? {}
  const ownerEmails =
    process.env.OWNER_EMAILS?.split(",")
      .map((email) => email.trim().toLowerCase())
      .filter(Boolean) ?? []
  const signedInEmail =
    portal.kind === "clerk" ? (portal.primaryEmail ?? "") : portal.email
  const isOwner = ownerEmails.includes(signedInEmail)
  const activeView = getActiveView(resolvedSearchParams.view, isOwner)
  const availability = getTwoWeekAvailability()
  const bookableSlots = availability.filter((slot) => slot.status !== "booked")
  const bookingState = resolvedSearchParams.booking
  const bookingMessage = resolvedSearchParams.message
  const availabilitySummary = availability.reduce(
    (acc, slot) => {
      acc[slot.status] += 1
      return acc
    },
    {
      available: 0,
      booked: 0,
      waitlist: 0,
    }
  )

  async function submitBooking(formData: FormData) {
    "use server"

    await ensurePortalUserForBooking()

    const selectedDesignId = String(formData.get("designId") ?? "")
    const selectedSlotId = String(formData.get("slotId") ?? "")

    if (!selectedDesignId || !selectedSlotId) {
      redirect("/dashboard?booking=error&message=Select+design+and+slot")
    }

    const designExists = flashDesigns.some(
      (design) => design.id === selectedDesignId
    )
    const selectedSlot = getTwoWeekAvailability().find(
      (slot) => slot.id === selectedSlotId
    )

    if (!designExists || !selectedSlot) {
      redirect("/dashboard?booking=error&message=Invalid+booking+selection")
    }

    if (selectedSlot.status === "booked") {
      redirect("/dashboard?booking=error&message=Slot+is+no+longer+bookable")
    }

    redirect(
      `/dashboard?booking=success&message=Booking+request+submitted+for+${selectedDesignId}`
    )
  }

  return (
    <main className="min-h-dvh w-full font-mono">
      <BookingFeedbackDialog />
      <DashboardShell activeView={activeView} isOwner={isOwner}>
        <div className="flex flex-col space-y-6">
          <header className="flex flex-wrap items-center justify-between gap-4 border-b border-border pb-6">
            <div className="space-y-1">
              <p className="text-xs font-semibold tracking-[0.24em] text-muted-foreground uppercase">
                Overview
              </p>
              <h1 className="text-2xl font-bold tracking-tight">
                Client Dashboard
              </h1>
            </div>
            <div className="flex items-center gap-3">
              {portal.kind === "clerk" ? (
                <DashboardAuthControls variant="clerk" />
              ) : (
                <DashboardAuthControls variant="demo" email={portal.email} />
              )}
            </div>
          </header>
          {/* <section className="grid gap-4 md:grid-cols-3">
            <Card>
              <CardHeader>
                <CardTitle className="flex items-center gap-2 text-base font-bold uppercase">
                  <LayoutDashboard className="size-4" />
                  Dashboard Foundation
                </CardTitle>
                <CardDescription>
                  Core shell, spacing system, and responsive structure are now in
                  place.
                </CardDescription>
              </CardHeader>
              <CardContent>
                <Badge variant="primary">P1 Completed</Badge>
              </CardContent>
            </Card>

            <Card>
              <CardHeader>
                <CardTitle className="flex items-center gap-2 text-base font-bold uppercase">
                  <CalendarDays className="size-4" />
                  Flash Gallery Zone
                </CardTitle>
                <CardDescription>
                  Flash gallery includes catalog entries with stable IDs for
                  booking flow.
                </CardDescription>
              </CardHeader>
              <CardContent>
                <Badge variant="primary">P2 Completed</Badge>
              </CardContent>
            </Card>

            <Card>
              <CardHeader>
                <CardTitle className="flex items-center gap-2 text-base font-bold uppercase">
                  <CalendarDays className="size-4" />
                  Availability Zone
                </CardTitle>
                <CardDescription>
                  Two-week booking slots are available with status labels.
                </CardDescription>
              </CardHeader>
              <CardContent>
                <Badge variant="primary">P3 Completed</Badge>
              </CardContent>
            </Card>
          </section> */}

          {activeView === "flash" ? (
            <section>
              <Card className="relative overflow-hidden border-border/80">
                <Image
                  src="/images/spider.png"
                  alt=""
                  width={80}
                  height={80}
                  className="pointer-events-none absolute top-3 left-2 z-0 size-12 -rotate-6 object-contain opacity-[0.45] sm:top-4 sm:left-4 sm:size-16 dark:opacity-[0.55]"
                  aria-hidden
                />
                <Image
                  src="/images/flower.png"
                  alt=""
                  width={80}
                  height={80}
                  className="pointer-events-none absolute top-3 right-2 z-0 size-12 rotate-12 object-contain opacity-45 sm:top-4 sm:right-4 sm:size-16 dark:opacity-55"
                  aria-hidden
                />
                <CardHeader className="relative z-10 pt-6 pb-2 sm:px-6 sm:pt-6 sm:pb-2">
                  <CardTitle className="text-xl font-bold tracking-[0.06em] uppercase">
                    Flash Designs
                  </CardTitle>
                  <CardDescription>
                    Reference photography for the current flash lineup; artwork
                    may vary per session.
                  </CardDescription>
                </CardHeader>
                <CardContent>
                  <div className="grid gap-4 sm:grid-cols-2 xl:grid-cols-3">
                    {flashDesigns.map((design) => (
                      <Card
                        key={design.id}
                        className="overflow-hidden border-border/80"
                      >
                        <div className="relative h-40 w-full overflow-hidden border-b border-border/80 bg-muted/30">
                          {design.imageSrc ? (
                            <Image
                              src={design.imageSrc}
                              alt={`${design.name} flash reference`}
                              fill
                              className="object-cover"
                              sizes="(max-width: 640px) 100vw, (max-width: 1280px) 50vw, 33vw"
                            />
                          ) : (
                            <div className="flex h-full items-center justify-center">
                              <span className="text-sm font-semibold tracking-[0.2em] text-muted-foreground uppercase">
                                Placeholder
                              </span>
                            </div>
                          )}
                        </div>
                        <CardHeader className="gap-2 p-4">
                          <div className="flex items-center justify-between gap-2">
                            <CardTitle className="text-base font-bold tracking-wide uppercase">
                              {design.name}
                            </CardTitle>
                            <Badge variant="outline">{design.id}</Badge>
                          </div>
                          <CardDescription>{design.style}</CardDescription>
                        </CardHeader>
                        <CardContent className="space-y-1 p-4 pt-0 text-sm text-muted-foreground">
                          <p>Placement: {design.placement}</p>
                          <p>Session: {design.session}</p>
                        </CardContent>
                      </Card>
                    ))}
                  </div>
                </CardContent>
              </Card>
            </section>
          ) : null}

          {activeView === "schedule" ? (
            <DashboardScheduleSection
              slots={availability}
              summary={availabilitySummary}
            />
          ) : null}

          {activeView === "booking" ? (
            <section>
              <Card>
                <CardHeader>
                  <CardTitle className="text-xl font-bold tracking-[0.06em] uppercase">
                    Booking Form
                  </CardTitle>
                  <CardDescription>
                    Choose a flash design and valid slot from the active
                    two-week schedule.
                  </CardDescription>
                </CardHeader>
                <CardContent className="space-y-4">
                  {bookingState === "error" ? (
                    <div className="rounded-lg border border-red-700 bg-red-900/20 p-3 text-sm text-red-300">
                      {bookingMessage ?? "Unable to submit booking."}
                    </div>
                  ) : null}

                  <form
                    action={submitBooking}
                    className="grid gap-4 md:grid-cols-2"
                  >
                    <label className="space-y-2 text-sm">
                      <span className="font-medium">Flash Design</span>
                      <select
                        name="designId"
                        required
                        defaultValue=""
                        className="w-full rounded-md border border-border bg-background px-3 py-2 text-sm text-foreground outline-none focus:border-primary"
                      >
                        <option value="" disabled>
                          Select a design
                        </option>
                        {flashDesigns.map((design) => (
                          <option key={design.id} value={design.id}>
                            {design.id} - {design.name}
                          </option>
                        ))}
                      </select>
                    </label>

                    <label className="space-y-2 text-sm">
                      <span className="font-medium">Date & Session</span>
                      <select
                        name="slotId"
                        required
                        defaultValue=""
                        className="w-full rounded-md border border-border bg-background px-3 py-2 text-sm text-foreground outline-none focus:border-primary"
                      >
                        <option value="" disabled>
                          Select a slot
                        </option>
                        {bookableSlots.map((slot) => (
                          <option key={slot.id} value={slot.id}>
                            {slot.dateLabel} - {slot.weekdayLabel} -{" "}
                            {slot.timeLabel} ({slot.status})
                          </option>
                        ))}
                      </select>
                    </label>

                    <div className="flex items-center justify-end gap-3 md:col-span-2">
                      {/* <Badge variant="outline">P4 Active</Badge> */}
                      <Button type="submit">Submit Booking Request</Button>
                    </div>
                  </form>
                </CardContent>
              </Card>
            </section>
          ) : null}

          {activeView === "owner" && isOwner ? (
            <section>
              <Card>
                <CardHeader>
                  <CardTitle className="text-xl font-bold tracking-[0.06em] uppercase">
                    Owner Analytics
                  </CardTitle>
                  <CardDescription>
                    Monitor portal usage, form submissions, and schedule
                    pressure.
                  </CardDescription>
                </CardHeader>
                <CardContent className="space-y-4">
                  <div className="grid gap-4 md:grid-cols-3">
                    <Card className="border-border/80">
                      <CardContent className="p-4">
                        <p className="text-xs tracking-wide text-muted-foreground uppercase">
                          Active Portal Users
                        </p>
                        <p className="mt-2 text-3xl font-semibold">
                          {mockPortalUsers}
                        </p>
                      </CardContent>
                    </Card>
                    <Card className="border-border/80">
                      <CardContent className="p-4">
                        <p className="text-xs tracking-wide text-muted-foreground uppercase">
                          Total Submissions
                        </p>
                        <p className="mt-2 text-3xl font-semibold">
                          {mockBookingSubmissions.length}
                        </p>
                      </CardContent>
                    </Card>
                    <Card className="border-border/80">
                      <CardContent className="p-4">
                        <p className="text-xs tracking-wide text-muted-foreground uppercase">
                          Schedule Load
                        </p>
                        <p className="mt-2 text-3xl font-semibold">
                          {Math.round(
                            (availabilitySummary.booked / availability.length) *
                              100
                          )}
                          %
                        </p>
                      </CardContent>
                    </Card>
                  </div>

                  <OwnerBookingManagement
                    initialSubmissions={mockBookingSubmissions}
                    flashDesigns={flashDesigns.map(({ id, name }) => ({
                      id,
                      name,
                    }))}
                  />
                </CardContent>
              </Card>
            </section>
          ) : null}
        </div>
      </DashboardShell>
    </main>
  )
}
