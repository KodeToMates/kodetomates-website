import { handleTurnstileFormProxy } from '@/lib/turnstile/proxy'

const SEO_AUDIT_ALLOWED_ACTIONS = ['seo-audit'] as const

export async function POST(req: Request) {
  return handleTurnstileFormProxy(req, {
    backendPath: '/seo-audit',
    allowedActions: SEO_AUDIT_ALLOWED_ACTIONS,
    defaultErrorMessage: 'Failed to submit SEO audit request',
  })
}
