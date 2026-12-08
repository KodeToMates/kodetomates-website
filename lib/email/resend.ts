import { siteConfig } from '@/config/site'

const RESEND_API_URL = 'https://api.resend.com/emails'
const RESEND_TIMEOUT_MS = 10_000

export interface ContactEmailPayload {
  fullName: string
  email: string
  phone?: string
  company?: string
  subject?: string
  message: string
  leadSource?: string
}

interface ResendSendRequest {
  from: string
  to: string[]
  reply_to?: string
  subject: string
  html: string
  text: string
}

function escapeHtml(value: string): string {
  return value
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;')
    .replace(/"/g, '&quot;')
    .replace(/'/g, '&#39;')
}

function stripLineBreaks(value: string): string {
  return value.replace(/[\r\n]+/g, ' ').trim()
}

function getResendConfig() {
  const apiKey = process.env.RESEND_API_KEY?.trim()
  const fromEmail = process.env.RESEND_FROM_EMAIL?.trim()
  const toEmails = (process.env.RESEND_TO_EMAIL ?? '')
    .split(',')
    .map((address) => address.trim())
    .filter(Boolean)

  if (!apiKey || !fromEmail || toEmails.length === 0) {
    throw new Error(
      'Resend email delivery is not configured on the server (missing RESEND_API_KEY, RESEND_FROM_EMAIL, or RESEND_TO_EMAIL).'
    )
  }

  return { apiKey, fromEmail, toEmails }
}

async function sendResendEmail(apiKey: string, payload: ResendSendRequest): Promise<{ id?: string }> {
  const response = await fetch(RESEND_API_URL, {
    method: 'POST',
    headers: {
      Authorization: `Bearer ${apiKey}`,
      'Content-Type': 'application/json',
      Accept: 'application/json',
    },
    signal: AbortSignal.timeout(RESEND_TIMEOUT_MS),
    body: JSON.stringify(payload),
  })

  const data = (await response.json().catch(() => null)) as { id?: string; message?: string; name?: string } | null

  if (!response.ok) {
    const details = data?.message || data?.name || `HTTP ${response.status}`
    throw new Error(`Resend API error: ${details}`)
  }

  return data ?? {}
}

function buildTeamNotificationEmail(data: ContactEmailPayload): {
  subject: string
  html: string
  text: string
} {
  const safeName = escapeHtml(data.fullName)
  const safeEmail = escapeHtml(data.email)
  const safePhone = escapeHtml(data.phone || 'Not provided')
  const safeCompany = escapeHtml(data.company || 'Not provided')
  const safeSubject = escapeHtml(data.subject || 'General Inquiry')
  const safeLeadSource = escapeHtml(data.leadSource || 'KodeToMates Website')
  const safeMessage = escapeHtml(data.message).replace(/\n/g, '<br />')

  const cleanTopic = stripLineBreaks(data.subject || data.fullName)
  const subject = `New Contact Enquiry: ${cleanTopic} — ${stripLineBreaks(data.fullName)}`
  const replyHref = `mailto:${encodeURIComponent(stripLineBreaks(data.email))}?subject=${encodeURIComponent(`Re: ${cleanTopic}`)}`
  const submittedAt = new Date().toLocaleString('en-IN', {
    dateStyle: 'medium',
    timeStyle: 'short',
    timeZone: 'Asia/Kolkata',
  })

  const html = `<!DOCTYPE html>
<html lang="en">
<head><meta charset="UTF-8"><title>${escapeHtml(subject)}</title></head>
<body style="margin:0;padding:24px 0;background-color:#0C0B0A;font-family:-apple-system,BlinkMacSystemFont,'Segoe UI',Roboto,sans-serif;color:#FFFFFF;">
  <table role="presentation" width="100%" cellspacing="0" cellpadding="0" border="0" style="background-color:#0C0B0A;">
    <tr>
      <td align="center" style="padding:16px;">
        <table role="presentation" width="100%" cellspacing="0" cellpadding="0" border="0" style="max-width:600px;background-color:#161412;border:1px solid rgba(255,255,255,0.12);border-radius:20px;overflow:hidden;">
          <tr>
            <td style="background:linear-gradient(135deg,#FF914D 0%,#E4521B 55%,#AB003E 100%);padding:24px 28px;">
              <div style="font-size:20px;font-weight:700;color:#FFFFFF;letter-spacing:-0.03em;">
                Kode<span style="color:#FFE2D5;">To</span>Mates
              </div>
              <h1 style="margin:12px 0 4px;font-size:20px;font-weight:700;color:#FFFFFF;letter-spacing:-0.02em;">
                New Website Contact Enquiry
              </h1>
              <p style="margin:0;font-size:13px;color:rgba(255,255,255,0.88);">
                Received from ${safeLeadSource}
              </p>
            </td>
          </tr>
          <tr>
            <td style="padding:28px;">
              <div style="background:rgba(228,82,27,0.12);border:1px solid rgba(228,82,27,0.3);border-radius:12px;padding:14px 16px;margin-bottom:22px;">
                <span style="display:block;font-size:11px;font-weight:700;letter-spacing:0.08em;text-transform:uppercase;color:#FF914D;margin-bottom:4px;">Topic / Subject</span>
                <span style="font-size:16px;font-weight:700;color:#FFFFFF;">${safeSubject}</span>
              </div>

              <table role="presentation" width="100%" cellspacing="0" cellpadding="0" border="0" style="border-collapse:collapse;font-size:14px;">
                <tr>
                  <td style="padding:10px 0;color:#A69E96;width:130px;border-bottom:1px solid rgba(255,255,255,0.08);">Full Name</td>
                  <td style="padding:10px 0;color:#FFFFFF;font-weight:600;border-bottom:1px solid rgba(255,255,255,0.08);">${safeName}</td>
                </tr>
                <tr>
                  <td style="padding:10px 0;color:#A69E96;border-bottom:1px solid rgba(255,255,255,0.08);">Email</td>
                  <td style="padding:10px 0;color:#FF914D;font-weight:600;border-bottom:1px solid rgba(255,255,255,0.08);">
                    <a href="mailto:${safeEmail}" style="color:#FF914D;text-decoration:none;">${safeEmail}</a>
                  </td>
                </tr>
                <tr>
                  <td style="padding:10px 0;color:#A69E96;border-bottom:1px solid rgba(255,255,255,0.08);">Phone</td>
                  <td style="padding:10px 0;color:#FFFFFF;border-bottom:1px solid rgba(255,255,255,0.08);">${safePhone}</td>
                </tr>
                <tr>
                  <td style="padding:10px 0;color:#A69E96;border-bottom:1px solid rgba(255,255,255,0.08);">Company</td>
                  <td style="padding:10px 0;color:#FFFFFF;border-bottom:1px solid rgba(255,255,255,0.08);">${safeCompany}</td>
                </tr>
              </table>

              <div style="margin-top:20px;background:#0F0E0D;border:1px solid rgba(255,255,255,0.08);border-radius:12px;padding:16px;">
                <span style="display:block;font-size:11px;font-weight:700;letter-spacing:0.08em;text-transform:uppercase;color:#A69E96;margin-bottom:8px;">Message</span>
                <div style="font-size:14px;line-height:1.65;color:#EAE5DF;">${safeMessage}</div>
              </div>

              <div style="margin-top:24px;text-align:center;">
                <a href="${replyHref}" style="display:inline-block;padding:12px 26px;background:linear-gradient(135deg,#FF914D,#E4521B);color:#FFFFFF;text-decoration:none;font-weight:600;font-size:13px;border-radius:9999px;">
                  Reply Directly to ${safeName} &rarr;
                </a>
              </div>
            </td>
          </tr>
          <tr>
            <td style="background-color:#0F0E0D;border-top:1px solid rgba(255,255,255,0.06);padding:14px 24px;text-align:center;font-size:11px;color:#756E68;">
              Submitted ${escapeHtml(submittedAt)} IST &bull; ${escapeHtml(siteConfig.domain)}
            </td>
          </tr>
        </table>
      </td>
    </tr>
  </table>
</body>
</html>`

  const text = [
    'New KodeToMates Contact Enquiry',
    `Source: ${data.leadSource || 'KodeToMates Website'}`,
    `Name: ${data.fullName}`,
    `Email: ${data.email}`,
    `Phone: ${data.phone || 'Not provided'}`,
    `Company: ${data.company || 'Not provided'}`,
    `Subject: ${data.subject || 'General Inquiry'}`,
    '',
    'Message:',
    data.message,
  ].join('\n')

  return { subject, html, text }
}

function buildVisitorConfirmationEmail(data: ContactEmailPayload): {
  subject: string
  html: string
  text: string
} {
  const safeName = escapeHtml(data.fullName)
  const safeSubject = escapeHtml(data.subject || 'your project inquiry')
  const safeMessage = escapeHtml(data.message).replace(/\n/g, '<br />')
  const subject = 'We received your message — KodeToMates'

  const html = `<!DOCTYPE html>
<html lang="en">
<head><meta charset="UTF-8"><title>${subject}</title></head>
<body style="margin:0;padding:24px 0;background-color:#FAF8F5;font-family:-apple-system,BlinkMacSystemFont,'Segoe UI',Roboto,sans-serif;color:#161413;">
  <table role="presentation" width="100%" cellspacing="0" cellpadding="0" border="0" style="background-color:#FAF8F5;">
    <tr>
      <td align="center" style="padding:16px;">
        <table role="presentation" width="100%" cellspacing="0" cellpadding="0" border="0" style="max-width:580px;background-color:#FFFFFF;border:1px solid #E8E2D9;border-radius:20px;overflow:hidden;">
          <tr>
            <td style="background:#161413;padding:24px 28px;">
              <div style="font-size:20px;font-weight:700;color:#FFFFFF;letter-spacing:-0.03em;">
                Kode<span style="color:#E4521B;">To</span>Mates
              </div>
              <p style="margin:8px 0 0;font-size:13px;color:#D6CFC9;">
                Confirmation of your enquiry
              </p>
            </td>
          </tr>
          <tr>
            <td style="padding:28px;">
              <h1 style="margin:0 0 12px;font-size:20px;font-weight:700;color:#161413;letter-spacing:-0.02em;">
                Thanks for reaching out, ${safeName}!
              </h1>
              <p style="margin:0 0 18px;font-size:14.5px;line-height:1.65;color:#4B4540;">
                We&apos;ve received your message regarding <strong style="color:#161413;">${safeSubject}</strong>. Our engineering team reviews every enquiry carefully and will get back to you within <strong>24 hours</strong>.
              </p>

              <div style="background:#FAF8F5;border:1px solid #E8E2D9;border-radius:12px;padding:16px;margin-bottom:22px;">
                <span style="display:block;font-size:11px;font-weight:700;letter-spacing:0.08em;text-transform:uppercase;color:#E4521B;margin-bottom:6px;">Your Message Summary</span>
                <div style="font-size:13.5px;line-height:1.6;color:#4B4540;">${safeMessage}</div>
              </div>

              <div style="text-align:center;">
                <a href="${siteConfig.url}/what-we-do" style="display:inline-block;padding:12px 26px;background:#E4521B;color:#FFFFFF;text-decoration:none;font-weight:600;font-size:13px;border-radius:9999px;">
                  Explore What We Build &rarr;
                </a>
              </div>
            </td>
          </tr>
          <tr>
            <td style="background-color:#FAF8F5;border-top:1px solid #E8E2D9;padding:14px 24px;text-align:center;font-size:11.5px;color:#6B645E;">
              &copy; KodeToMates &bull; <a href="${siteConfig.url}" style="color:#E4521B;text-decoration:none;">${siteConfig.domain}</a>
            </td>
          </tr>
        </table>
      </td>
    </tr>
  </table>
</body>
</html>`

  const text = [
    `Thanks for reaching out, ${data.fullName}!`,
    '',
    `We have received your message regarding "${data.subject || 'your project inquiry'}" and will get back to you within 24 hours.`,
    '',
    'Your message:',
    data.message,
    '',
    `— KodeToMates (${siteConfig.url})`,
  ].join('\n')

  return { subject, html, text }
}

/**
 * Dispatches the team notification email (required) and visitor auto-reply confirmation
 * email (best-effort) concurrently through Resend.
 */
export async function sendContactEmailsViaResend(data: ContactEmailPayload): Promise<void> {
  const { apiKey, fromEmail, toEmails } = getResendConfig()
  const teamTemplate = buildTeamNotificationEmail(data)
  const visitorTemplate = buildVisitorConfirmationEmail(data)
  const cleanVisitorEmail = stripLineBreaks(data.email)

  const [teamResult, visitorResult] = await Promise.allSettled([
    sendResendEmail(apiKey, {
      from: fromEmail,
      to: toEmails,
      reply_to: cleanVisitorEmail,
      subject: teamTemplate.subject,
      html: teamTemplate.html,
      text: teamTemplate.text,
    }),
    sendResendEmail(apiKey, {
      from: fromEmail,
      to: [cleanVisitorEmail],
      reply_to: toEmails[0],
      subject: visitorTemplate.subject,
      html: visitorTemplate.html,
      text: visitorTemplate.text,
    }),
  ])

  if (teamResult.status === 'rejected') {
    throw teamResult.reason instanceof Error
      ? teamResult.reason
      : new Error('Failed to deliver contact enquiry email via Resend.')
  }

  if (visitorResult.status === 'rejected') {
    console.warn(
      '[Resend] Visitor confirmation email was not delivered (team notification succeeded):',
      visitorResult.reason instanceof Error ? visitorResult.reason.message : visitorResult.reason
    )
  }
}
