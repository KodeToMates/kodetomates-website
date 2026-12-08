import { postInternalApiJson } from './contact'

export interface SeoAuditRequestPayload {
  fullName: string
  email: string
  websiteUrl: string
  primaryGoal?: string
  monthlyTraffic?: string
  notes?: string
  turnstileToken: string
  turnstileAction: 'seo-audit'
}

export interface SeoAuditResponse {
  success: boolean
  message: string
  id?: number
}

/**
 * Submits the technical SEO audit form payload to POST /api/seo-audit (Turnstile-verified proxy).
 */
export async function submitSeoAuditRequest(
  payload: SeoAuditRequestPayload
): Promise<SeoAuditResponse> {
  const responseData = await postInternalApiJson<SeoAuditResponse>('/api/seo-audit', payload)
  return (
    responseData ?? {
      success: true,
      message: 'Technical SEO audit request registered successfully',
    }
  )
}
