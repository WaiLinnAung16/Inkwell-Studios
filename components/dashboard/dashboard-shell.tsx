"use client"

import Image from "next/image"
import { useMemo, useState, type ComponentType, type ReactNode } from "react"
import {
  BarChart3,
  CalendarDays,
  ChevronLeft,
  ChevronRight,
  ClipboardList,
  Images,
} from "lucide-react"
import Link from "next/link"
import { usePathname, useSearchParams } from "next/navigation"

import { cn } from "@/lib/utils"

type DashboardView = "flash" | "booking" | "schedule" | "owner"

type DashboardShellProps = {
  activeView: DashboardView
  isOwner: boolean
  children: ReactNode
}

type NavItem = {
  id: DashboardView
  label: string
  icon: ComponentType<{ className?: string }>
}

const baseNavItems: NavItem[] = [
  { id: "flash", label: "Flash Designs", icon: Images },
  { id: "booking", label: "Booking Form", icon: ClipboardList },
  { id: "schedule", label: "Schedule", icon: CalendarDays },
]

const ownerNavItem: NavItem = {
  id: "owner",
  label: "Owner Analytics",
  icon: BarChart3,
}

export function DashboardShell({
  activeView,
  isOwner,
  children,
}: DashboardShellProps) {
  const pathname = usePathname()
  const searchParams = useSearchParams()
  const [isCollapsed, setIsCollapsed] = useState(false)

  const navItems = useMemo(
    () => (isOwner ? [...baseNavItems, ownerNavItem] : baseNavItems),
    [isOwner]
  )

  const viewHref = (view: DashboardView) => {
    const params = new URLSearchParams(searchParams.toString())
    params.set("view", view)
    const query = params.toString()
    return query ? `${pathname}?${query}` : pathname
  }

  return (
    <div className="flex min-h-dvh w-full flex-col lg:flex-row">
      <aside
        className={cn(
          "relative flex shrink-0 flex-col overflow-hidden border-sidebar-border bg-sidebar text-sidebar-foreground",
          "border-b lg:border-r lg:border-b-0",
          isCollapsed ? "lg:w-20" : "lg:w-64",
          "lg:sticky lg:top-0 lg:h-screen lg:max-h-screen"
        )}
      >
        <div className="flex items-center justify-between gap-2 border-b border-sidebar-border px-3 py-4">
          {!isCollapsed ? (
            <div className="min-w-0">
              <p className="truncate text-sm font-semibold text-sidebar-foreground">
                Inkwell Studios
              </p>
              <p className="truncate text-xs text-sidebar-foreground/70">
                Client dashboard
              </p>
            </div>
          ) : (
            <div
              className="size-2 shrink-0 rounded-full bg-foreground"
              aria-hidden
            />
          )}
          <button
            type="button"
            onClick={() => setIsCollapsed((prev) => !prev)}
            className="inline-flex size-8 shrink-0 items-center justify-center rounded-md border border-sidebar-border bg-sidebar-accent/50 text-sidebar-foreground transition hover:bg-sidebar-accent"
            aria-label={isCollapsed ? "Expand sidebar" : "Collapse sidebar"}
            title={isCollapsed ? "Expand sidebar" : "Collapse sidebar"}
          >
            {isCollapsed ? (
              <ChevronRight className="size-4" />
            ) : (
              <ChevronLeft className="size-4" />
            )}
          </button>
        </div>

        <Image
          src="/images/hand.png"
          alt=""
          width={64}
          height={64}
          className={cn(
            "pointer-events-none absolute right-10 z-0 object-contain opacity-[0.1] dark:opacity-[0.1] -rotate-6",
            isCollapsed ? "top-17 size-9" : "top-4 size-10"
          )}
          aria-hidden
        />

        <nav className="relative z-10 flex min-h-0 flex-1 flex-col gap-1 p-3 lg:overflow-y-auto">
          {navItems.map((item) => {
            const Icon = item.icon
            const isActive = activeView === item.id

            return (
              <Link
                key={item.id}
                href={viewHref(item.id)}
                title={item.label}
                className={cn(
                  "inline-flex h-10 items-center rounded-md px-3 text-sm font-medium transition",
                  isActive
                    ? "bg-foreground text-background"
                    : "text-sidebar-foreground hover:bg-black/5 hover:text-sidebar-foreground dark:hover:bg-white/10",
                  isCollapsed ? "justify-center px-0" : "justify-start gap-2"
                )}
              >
                <Icon className="size-4 shrink-0" />
                {!isCollapsed ? <span>{item.label}</span> : null}
              </Link>
            )
          })}
        </nav>

        {/* <Image
          src="/images/skull.png"
          alt=""
          width={56}
          height={56}
          className={cn(
            "pointer-events-none absolute bottom-3 left-2 z-0 object-contain opacity-50 dark:opacity-[0.58] rotate-6",
            isCollapsed ? "size-9" : "size-12"
          )}
          aria-hidden
        /> */}
        <Image
          src="/images/hand-2.png"
          alt=""
          width={56}
          height={56}
          className={cn(
            "pointer-events-none absolute bottom-3 right-2 z-0 object-contain opacity-50 dark:opacity-[0.58] -rotate-6",
            isCollapsed ? "size-9" : "size-12"
          )}
          aria-hidden
        />
      </aside>

      <div className="flex min-h-0 flex-1 flex-col bg-background">
        <div className="flex-1 overflow-y-auto">
          <div className="space-y-6 p-4 sm:p-6 lg:p-8">{children}</div>
        </div>
      </div>
    </div>
  )
}
