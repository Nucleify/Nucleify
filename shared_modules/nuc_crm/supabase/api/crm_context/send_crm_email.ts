import type { CrmEmailAttachment, CrmEnv } from './types'

export async function sendCrmEmail(
  env: CrmEnv,
  message: {
    to: string
    subject: string
    text?: string
    html?: string
    attachments?: CrmEmailAttachment[]
  }
): Promise<{ id: string | null; error: string | null }> {
  if (!env.resendKey || !env.from) {
    return { id: null, error: 'Email service not configured.' }
  }
  try {
    const res = await fetch('https://api.resend.com/emails', {
      method: 'POST',
      headers: {
        Authorization: `Bearer ${env.resendKey}`,
        'Content-Type': 'application/json',
      },
      body: JSON.stringify({
        from: env.from,
        to: [message.to],
        reply_to: env.replyTo || undefined,
        subject: message.subject,
        text: message.text,
        html: message.html,
        attachments: message.attachments,
      }),
    })
    const body = (await res.json().catch(() => ({}))) as {
      id?: string
      message?: string
    }
    if (!res.ok) {
      return {
        id: null,
        error: body.message || `Resend API error (${res.status})`,
      }
    }
    return { id: body.id ?? null, error: null }
  } catch (e) {
    return {
      id: null,
      error: e instanceof Error ? e.message : 'Email send failed',
    }
  }
}
