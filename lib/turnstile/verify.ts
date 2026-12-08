import { siteConfig } from '@/config/site'

const SITEVERIFY_URL = 'https://challenges.cloudflare.com/turnstile/v0/siteverify'
const MAX_TOKEN_LENGTH = 2048
const LOCAL_DEV_HOSTNAMES = ['localhost', '127.0.0.1'] as const
const LOCAL_HOSTNAME_SET = new Set<string>(LOCAL_DEV_HOSTNAMES)

interface SiteverifyResponse {
  success?: boolean
  action?: string
  hostname?: string
  'error-codes'?: string[]
}

export interface VerifyTurnstileParams {
  token: unknown
  expectedAction: unknown
  allowedActions: readonly string[]
  remoteIp?: string
}

export type VerifyTurnstileResult =
  | { ok: true }
  | { ok: false; error: string }

function normalizeHostname(rawValue: string | undefined): string | null {
  if (!rawValue) return null
  const trimmed = rawValue.trim().toLowerCase()
  if (!trimmed) return null

  try {
    const withProtocol = trimmed.includes('://') ? trimmed : `https://${trimmed}`
    return new URL(withProtocol).hostname.toLowerCase() || null
  } catch {
    const withoutScheme = trimmed.replace(/^https?:\/\//, '').split('/')[0]?.split(':')[0]?.trim()
    return withoutScheme || null
  }
}

function getExpectedHostnames(): Set<string> {
  const configured = (process.env.TURNSTILE_HOSTNAMES ?? '')
    .split(',')
    .map((entry) => normalizeHostname(entry))
    .filter((hostname): hostname is string => Boolean(hostname))

  if (process.env.NODE_ENV !== 'production') {
    return new Set([...configured, ...LOCAL_DEV_HOSTNAMES])
  }

  // Merge configured non-local hostnames with canonical site and deployment hostnames.
  // Production never allows localhost/127.0.0.1 even if copied from .env.local.
  const productionCandidates = [
    ...configured,
    normalizeHostname(siteConfig.domain),
    normalizeHostname(siteConfig.url),
    normalizeHostname(process.env.NEXT_PUBLIC_SITE_URL),
    normalizeHostname(process.env.VERCEL_PROJECT_PRODUCTION_URL),
    normalizeHostname(process.env.VERCEL_BRANCH_URL),
    normalizeHostname(process.env.VERCEL_URL),
  ]
    .filter((hostname): hostname is string => Boolean(hostname))
    .filter((hostname) => !LOCAL_HOSTNAME_SET.has(hostname))

  return new Set(productionCandidates)
}

/**
 * Extracts the client IP address from reverse-proxy headers for Turnstile siteverify.
 */
export function extractClientIp(req: Request): string | undefined {
  const forwardedFor = req.headers.get('x-forwarded-for')
  if (forwardedFor) {
    const firstIp = forwardedFor.split(',')[0]?.trim()
    if (firstIp) return firstIp
  }
  const realIp = req.headers.get('x-real-ip')?.trim()
  return realIp || undefined
}

/**
 * Verifies a single-use Cloudflare Turnstile token server-side against siteverify.
 * Fails closed on missing secrets, invalid tokens, unexpected actions, or disallowed hostnames.
 */
export async function verifyTurnstileToken({
  token,
  expectedAction,
  allowedActions,
  remoteIp,
}: VerifyTurnstileParams): Promise<VerifyTurnstileResult> {
  const secret = process.env.TURNSTILE_SECRET_KEY?.trim()
  const expectedHostnames = getExpectedHostnames()

  if (!secret || expectedHostnames.size === 0) {
    console.error('[Turnstile] Missing TURNSTILE_SECRET_KEY or TURNSTILE_HOSTNAMES configuration', {
      hasSecret: Boolean(secret),
      expectedHostnameCount: expectedHostnames.size,
    })
    return { ok: false, error: 'Human verification is unavailable. Please try again later.' }
  }

  if (typeof token !== 'string' || token.length === 0 || token.length > MAX_TOKEN_LENGTH) {
    return { ok: false, error: 'Please complete the "Verify you are human" check before submitting.' }
  }

  if (typeof expectedAction !== 'string' || !allowedActions.includes(expectedAction)) {
    return { ok: false, error: 'Invalid verification action. Please refresh and try again.' }
  }

  const body = new URLSearchParams({
    secret,
    response: token,
  })
  if (remoteIp) {
    body.set('remoteip', remoteIp)
  }

  let result: SiteverifyResponse
  try {
    const response = await fetch(SITEVERIFY_URL, {
      method: 'POST',
      headers: { 'Content-Type': 'application/x-www-form-urlencoded' },
      signal: AbortSignal.timeout(10_000),
      body,
    })

    if (!response.ok) {
      throw new Error(`siteverify HTTP ${response.status}`)
    }

    result = (await response.json()) as SiteverifyResponse
  } catch (error) {
    console.error('[Turnstile] siteverify request failed:', error)
    return { ok: false, error: 'Unable to verify human check right now. Please try again.' }
  }

  const verifiedHostname = normalizeHostname(
    typeof result.hostname === 'string' ? result.hostname : undefined
  )

  if (
    result.success !== true ||
    result.action !== expectedAction ||
    !verifiedHostname ||
    !expectedHostnames.has(verifiedHostname)
  ) {
    const errorCodes = result['error-codes'] ?? []
    if (errorCodes.includes('invalid-input-secret')) {
      console.error('[Turnstile] Invalid TURNSTILE_SECRET_KEY configured on server')
    }
    console.warn('[Turnstile] Verification rejected', {
      success: result.success,
      expectedAction,
      returnedAction: result.action,
      verifiedHostname,
      expectedHostnames: Array.from(expectedHostnames),
      errorCodes,
    })
    return { ok: false, error: 'Human verification failed. Please complete the check and try again.' }
  }

  return { ok: true }
}
