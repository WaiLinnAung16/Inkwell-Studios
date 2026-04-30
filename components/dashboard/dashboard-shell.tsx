"use client"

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
    <section
      className={cn(
        "grid gap-6 lg:min-h-[calc(100vh-10rem)]",
        isCollapsed ? "lg:grid-cols-[80px_1fr]" : "lg:grid-cols-[260px_1fr]"
      )}
    >
      <aside className="lg:sticky lg:top-8 lg:h-[calc(100vh-6rem)]">
        <div className="flex h-full flex-col rounded-xl border border-border bg-card">
          <div className="flex items-center justify-between border-b border-border px-3 py-3">
            {!isCollapsed ? (
              <p className="text-xs font-semibold tracking-[0.25em] uppercase text-muted-foreground">
                Dashboard
              </p>
            ) : (
              <div />
            )}
            <button
              type="button"
              onClick={() => setIsCollapsed((prev) => !prev)}
              className="inline-flex size-8 items-center justify-center rounded-md border border-border bg-background text-foreground transition hover:bg-muted"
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

          <nav className="flex flex-1 flex-col gap-2 p-3">
            {navItems.map((item) => {
              const Icon = item.icon
              const isActive = activeView === item.id

              return (
                <Link
                  key={item.id}
                  href={viewHref(item.id)}
                  title={item.label}
                  className={cn(
                    "inline-flex h-10 items-center rounded-md border px-3 text-sm tracking-wide uppercase transition",
                    isActive
                      ? "border-primary bg-primary text-primary-foreground"
                      : "border-border bg-transparent text-foreground hover:bg-muted",
                    isCollapsed ? "justify-center px-0" : "justify-start"
                  )}
                >
                  <Icon className={cn("size-4", !isCollapsed ? "mr-2" : "")} />
                  {!isCollapsed ? <span>{item.label}</span> : null}
                </Link>
              )
            })}
          </nav>
        </div>
      </aside>

      <div className="space-y-6">{children}</div>
    </section>
  )
}
