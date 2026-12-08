const SITEVERIFY_URL = 'https://challenges.cloudflare.com/turnstile/v0/siteverify'
const MAX_TOKEN_LENGTH = 2048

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

function getExpectedHostnames(): Set<string> {
  return new Set(
    (process.env.TURNSTILE_HOSTNAMES ?? '')
      .split(',')
      .map((hostname) => hostname.trim().toLowerCase())
      .filter(Boolean)
  )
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
    console.error('[Turnstile] Missing TURNSTILE_SECRET_KEY or TURNSTILE_HOSTNAMES configuration')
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

  const verifiedHostname =
    typeof result.hostname === 'string' ? result.hostname.trim().toLowerCase() : ''

  if (
    result.success !== true ||
    result.action !== expectedAction ||
    !expectedHostnames.has(verifiedHostname)
  ) {
    console.warn('[Turnstile] Verification rejected', {
      success: result.success,
      actionMatch: result.action === expectedAction,
      hostnameAllowed: expectedHostnames.has(verifiedHostname),
      errorCodes: result['error-codes'],
    })
    return { ok: false, error: 'Human verification failed. Please complete the check and try again.' }
  }

  return { ok: true }
}
