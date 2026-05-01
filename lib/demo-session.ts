const COOKIE_NAME = "inkwell_demo_session"

const DEFAULT_EMAIL = "testing@gmail.com"
const DEFAULT_PASSWORD = "testing123"

/** Demo credentials (override via env for different staging values). */
export const DEMO_LOGIN_EMAIL =
  process.env.DEMO_LOGIN_EMAIL?.trim().toLowerCase() ??
  DEFAULT_EMAIL.toLowerCase()

export const DEMO_LOGIN_PASSWORD =
  process.env.DEMO_LOGIN_PASSWORD ?? DEFAULT_PASSWORD

export function demoCredentialsMatch(email: string, password: string): boolean {
  return (
    email.trim().toLowerCase() === DEMO_LOGIN_EMAIL &&
    password === DEMO_LOGIN_PASSWORD
  )
}

export function getDemoSessionSecret(): string {
  return (
    process.env.DEMO_SESSION_SECRET ?? "inkwell-local-demo-only-change-me"
  )
}

export { COOKIE_NAME }

function encodeBase64Url(bytes: Uint8Array): string {
  let bin = ""
  bytes.forEach((b) => {
    bin += String.fromCharCode(b)
  })
  const b64 = btoa(bin)
  return b64.replace(/\+/g, "-").replace(/\//g, "_").replace(/=+$/, "")
}

function decodeBase64Url(s: string): Uint8Array {
  const pad = s.length % 4 === 0 ? "" : "=".repeat(4 - (s.length % 4))
  const b64 = s.replace(/-/g, "+").replace(/_/g, "/") + pad
  const bin = atob(b64)
  const out = new Uint8Array(bin.length)
  for (let i = 0; i < bin.length; i += 1) {
    out[i] = bin.charCodeAt(i)
  }
  return out
}

async function importHmacKey(secret: string): Promise<CryptoKey> {
  return crypto.subtle.importKey(
    "raw",
    new TextEncoder().encode(secret),
    { name: "HMAC", hash: "SHA-256" },
    false,
    ["sign", "verify"]
  )
}

function parsePayload(payload: string): { email: string; exp: number } | null {
  const i = payload.lastIndexOf("|")
  if (i <= 0) return null
  const email = payload.slice(0, i)
  const exp = Number(payload.slice(i + 1))
  if (!email || !Number.isFinite(exp)) return null
  return { email, exp }
}

export async function createDemoSessionToken(
  email: string,
  maxAgeSec: number
): Promise<string> {
  const normalized = email.trim().toLowerCase()
  const exp = Math.floor(Date.now() / 1000) + maxAgeSec
  const payload = `${normalized}|${exp}`
  const key = await importHmacKey(getDemoSessionSecret())
  const sig = await crypto.subtle.sign(
    "HMAC",
    key,
    new TextEncoder().encode(payload)
  )
  const sigPart = encodeBase64Url(new Uint8Array(sig))
  const payloadPart = encodeBase64Url(new TextEncoder().encode(payload))
  return `${payloadPart}.${sigPart}`
}

export async function verifyDemoSessionToken(
  token: string
): Promise<{ email: string } | null> {
  const parts = token.split(".")
  if (parts.length !== 2) return null
  const [payloadPart, sigPart] = parts
  let payloadBytes: Uint8Array
  let sigBytes: Uint8Array
  try {
    payloadBytes = decodeBase64Url(payloadPart)
    sigBytes = decodeBase64Url(sigPart)
  } catch {
    return null
  }

  const payload = new TextDecoder().decode(payloadBytes)
  const parsed = parsePayload(payload)
  if (!parsed) return null

  const now = Math.floor(Date.now() / 1000)
  if (parsed.exp <= now) return null

  const key = await importHmacKey(getDemoSessionSecret())
  const ok = await crypto.subtle.verify(
    "HMAC",
    key,
    sigBytes as BufferSource,
    payloadBytes as BufferSource
  )
  if (!ok) return null
  return { email: parsed.email }
}
