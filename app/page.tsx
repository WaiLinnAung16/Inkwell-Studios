import { Show } from "@clerk/nextjs"
import { DM_Serif_Display } from "next/font/google"
import Image from "next/image"
import Link from "next/link"
import { redirect } from "next/navigation"

import { PortalLoginClient } from "@/components/portal-login-client"
import { Button } from "@/components/ui/button"
import { getPortalUser } from "@/lib/portal-auth"

const brandSerif = DM_Serif_Display({
  subsets: ["latin"],
  weight: "400",
})

export default async function Page() {
  const portal = await getPortalUser()

  if (portal) {
    redirect("/dashboard")
  }

  return (
    <main className="relative min-h-screen overflow-hidden">
      <Image
        src="/images/inkwell-hero.png"
        alt=""
        fill
        priority
        className="object-cover object-center"
        sizes="100vw"
      />
      <div
        className="absolute inset-0 bg-neutral-950/78 backdrop-saturate-[0.65]"
        aria-hidden
      />
      <div
        className="absolute inset-0 bg-linear-to-b from-black/55 via-transparent to-black/60"
        aria-hidden
      />
      {/* <div
        className="pointer-events-none absolute inset-0 bg-[radial-gradient(ellipse_at_center,transparent_0%,rgba(0,0,0,0.55)_100%)]"
        aria-hidden
      /> */}

      <div className="relative z-10 mx-auto flex min-h-screen w-full max-w-6xl flex-col justify-center gap-12 px-5 py-16 lg:flex-row lg:items-center lg:gap-16 lg:px-10">
        <section className="flex-1 space-y-6 text-white lg:max-w-xl">
          <p className="text-xs tracking-[0.4em] text-neutral-400 uppercase">
            Inkwell Studios
          </p>
          <h1
            className={`${brandSerif.className} text-5xl leading-[1.05] tracking-tight text-balance text-neutral-50 sm:text-6xl`}
          >
            Your portal for bookings, flash, and studio updates
          </h1>
          <p className="max-w-md text-lg leading-relaxed text-neutral-400">
            Sign in to browse designs, manage appointments, and stay in sync with
            your artist—local studio login or Clerk when you&apos;re ready.
          </p>
        </section>

        <section className="w-full shrink-0 lg:max-w-md">
          <Show when="signed-out">
            <PortalLoginClient />
          </Show>
          <Show when="signed-in">
            <div className="rounded-3xl border border-white/12 bg-black/55 p-8 text-center text-white shadow-2xl backdrop-blur-2xl ring-1 ring-white/8">
              <p className="text-sm text-zinc-400">You&apos;re signed in.</p>
              <Button asChild className="mt-6" size="lg">
                <Link href="/dashboard">Go to dashboard</Link>
              </Button>
            </div>
          </Show>
        </section>
      </div>
    </main>
  )
}
