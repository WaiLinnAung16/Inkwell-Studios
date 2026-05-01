"use client"

import { SignInButton, SignUpButton } from "@clerk/nextjs"
import { Eye, EyeOff } from "lucide-react"
import { useRouter } from "next/navigation"
import { useState } from "react"

import { Button } from "@/components/ui/button"
import { cn } from "@/lib/utils"

export function PortalLoginClient() {
  const router = useRouter()
  const [email, setEmail] = useState("")
  const [password, setPassword] = useState("")
  const [showPassword, setShowPassword] = useState(false)
  const [error, setError] = useState<string | null>(null)
  const [pending, setPending] = useState(false)

  async function onSubmitLocal(e: React.FormEvent) {
    e.preventDefault()
    setError(null)
    setPending(true)
    try {
      const res = await fetch("/api/demo-auth/login", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ email, password }),
      })
      const data = (await res.json().catch(() => ({}))) as {
        error?: string
      }
      if (!res.ok) {
        setError(data.error ?? "Sign-in failed")
        return
      }
      router.push("/dashboard")
      router.refresh()
    } finally {
      setPending(false)
    }
  }

  return (
    <div
      className={cn(
        "w-full rounded-3xl border border-white/12 bg-black/55 p-8 shadow-2xl shadow-black/50 backdrop-blur-2xl",
        "ring-1 ring-white/8"
      )}
    >
      <h2 className="text-center text-2xl font-semibold tracking-tight text-neutral-50">
        Login
      </h2>

      <form onSubmit={onSubmitLocal} className="mt-8 space-y-4">
        <label className="block space-y-2 text-sm text-neutral-300">
          <span className="font-medium">Email</span>
          <input
            type="email"
            name="email"
            autoComplete="email"
            value={email}
            onChange={(ev) => setEmail(ev.target.value)}
            required
            className="w-full rounded-lg border border-white/15 bg-black/35 px-3 py-2.5 text-sm text-neutral-100 outline-none placeholder:text-neutral-600 focus:border-white/35 focus:ring-1 focus:ring-white/15"
          />
        </label>
        <label className="block space-y-2 text-sm text-neutral-300">
          <span className="font-medium">Password</span>
          <div className="relative">
            <input
              type={showPassword ? "text" : "password"}
              name="password"
              autoComplete="current-password"
              value={password}
              onChange={(ev) => setPassword(ev.target.value)}
              required
              className="w-full rounded-lg border border-white/15 bg-black/35 py-2.5 pr-11 pl-3 text-sm text-neutral-100 outline-none placeholder:text-neutral-600 focus:border-white/35 focus:ring-1 focus:ring-white/15"
            />
            <Button
              type="button"
              variant="ghost"
              size="icon-sm"
              className="absolute top-1/2 right-1 size-8 -translate-y-1/2 text-neutral-500 hover:bg-white/10 hover:text-neutral-100"
              aria-label={showPassword ? "Hide password" : "Show password"}
              aria-pressed={showPassword}
              onClick={() => setShowPassword((v) => !v)}
            >
              {showPassword ? (
                <EyeOff className="size-4" aria-hidden />
              ) : (
                <Eye className="size-4" aria-hidden />
              )}
            </Button>
          </div>
        </label>
        {error ? (
          <p className="text-sm text-red-400/95" role="alert">
            {error}
          </p>
        ) : null}
        <Button
          type="submit"
          className="h-11 w-full border border-white/15 bg-white font-medium text-black hover:bg-neutral-200"
          disabled={pending}
        >
          {pending ? "Signing in…" : "Login"}
        </Button>
      </form>

      <div className="relative my-6 py-1">
        <div className="absolute inset-0 flex items-center" aria-hidden>
          <div className="w-full border-t border-white/12" />
        </div>
        <div className="relative flex justify-center text-xs tracking-[0.2em] text-neutral-500 uppercase">
          <span className="bg-black/70 px-3 backdrop-blur-sm">Or</span>
        </div>
      </div>

      <SignInButton mode="modal" forceRedirectUrl="/dashboard">
        <Button
          type="button"
          size="lg"
          variant="outline"
          className="h-11 w-full border-white/25 bg-transparent text-neutral-100 hover:border-white/40 hover:bg-white/8 hover:text-white"
        >
          Login with Clerk
        </Button>
      </SignInButton>

      {/* <p className="mt-6 text-center text-sm text-neutral-500">
        Don&apos;t have an account?{" "}
        <SignUpButton mode="modal" forceRedirectUrl="/dashboard">
          <button
            type="button"
            className="font-medium text-white underline-offset-4 outline-none hover:text-neutral-300 hover:underline focus-visible:underline"
          >
            Sign up
          </button>
        </SignUpButton>
      </p> */}
    </div>
  )
}
