import { handleTurnstileFormProxy } from '@/lib/turnstile/proxy'

const CONTACT_ALLOWED_ACTIONS = ['home-contact', 'contact-page', 'enquiry-modal'] as const

export async function POST(req: Request) {
  return handleTurnstileFormProxy(req, {
    backendPath: '/contact',
    allowedActions: CONTACT_ALLOWED_ACTIONS,
    defaultErrorMessage: 'Failed to submit contact request',
  })
}
