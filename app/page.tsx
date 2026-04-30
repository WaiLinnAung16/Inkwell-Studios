import { Show, SignInButton, SignUpButton } from "@clerk/nextjs"
import { auth } from "@clerk/nextjs/server"
import Link from "next/link"
import { redirect } from "next/navigation"

import { Button } from "@/components/ui/button"

export default async function Page() {
  const { userId } = await auth()

  if (userId) {
    redirect("/dashboard")
  }

  return (
    <main className="mx-auto flex min-h-screen w-full max-w-6xl items-center px-6 py-16">
      <section className="w-full rounded-2xl border border-border bg-card p-10 text-card-foreground">
        <p className="text-xs tracking-[0.22em] uppercase text-muted-foreground">
          Inkwell Studios
        </p>
        <h1 className="mt-4 max-w-2xl text-4xl font-semibold tracking-tight">
          Client Portal
        </h1>
        <p className="mt-4 max-w-2xl text-sm text-muted-foreground">
          Sign in to access your dashboard, browse flash designs, and submit
          booking requests.
        </p>
        <div className="mt-8 flex flex-wrap items-center gap-3">
          <Show when="signed-out">
            <SignInButton mode="modal">
              <Button>Log in</Button>
            </SignInButton>
            <SignUpButton mode="modal">
              <Button variant="outline">Create account</Button>
            </SignUpButton>
          </Show>
          <Show when="signed-in">
            <Button asChild>
              <Link href="/dashboard">Go to dashboard</Link>
            </Button>
          </Show>
        </div>
      </section>
    </main>
  )
}
