import { NextResponse } from 'next/server'
import { getApiBaseUrl } from '@/lib/api/contact'
import { extractClientIp, verifyTurnstileToken } from './verify'

export interface TurnstileProxyOptions {
  backendPath: string
  allowedActions: readonly string[]
  defaultErrorMessage: string
}

/**
 * Validates the Turnstile challenge token on the Next.js server, strips Turnstile metadata,
 * and forwards the clean submission payload to the upstream Spring Boot API.
 */
export async function handleTurnstileFormProxy(
  req: Request,
  { backendPath, allowedActions, defaultErrorMessage }: TurnstileProxyOptions
): Promise<NextResponse> {
  let rawBody: unknown
  try {
    rawBody = await req.json()
  } catch {
    return NextResponse.json({ message: 'Invalid JSON request body.' }, { status: 400 })
  }

  if (!rawBody || typeof rawBody !== 'object' || Array.isArray(rawBody)) {
    return NextResponse.json({ message: 'Invalid request payload.' }, { status: 400 })
  }

  const {
    turnstileToken,
    turnstileAction,
    ...forwardPayload
  } = rawBody as Record<string, unknown>

  const verification = await verifyTurnstileToken({
    token: turnstileToken,
    expectedAction: turnstileAction,
    allowedActions,
    remoteIp: extractClientIp(req),
  })

  if (!verification.ok) {
    return NextResponse.json({ message: verification.error }, { status: 403 })
  }

  const baseUrl = (process.env.BACKEND_API_BASE_URL?.trim() || getApiBaseUrl()).replace(/\/+$/, '')
  const endpoint = `${baseUrl}${backendPath}`

  let upstreamResponse: Response
  try {
    upstreamResponse = await fetch(endpoint, {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
        Accept: 'application/json',
      },
      signal: AbortSignal.timeout(15_000),
      body: JSON.stringify(forwardPayload),
    })
  } catch (error) {
    const details = error instanceof Error ? error.message : 'Network error'
    return NextResponse.json(
      {
        message: `Unable to connect to the backend server (${details}). Please try again later.`,
      },
      { status: 502 }
    )
  }

  const upstreamData = await upstreamResponse.json().catch(() => null)

  if (!upstreamResponse.ok) {
    const message =
      upstreamData?.message ||
      upstreamData?.error ||
      `${defaultErrorMessage} (HTTP ${upstreamResponse.status})`
    return NextResponse.json({ message }, { status: upstreamResponse.status })
  }

  return NextResponse.json(upstreamData ?? { message: 'Submitted successfully' }, {
    status: upstreamResponse.status,
  })
}
