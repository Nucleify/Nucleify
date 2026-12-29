import { renderHtmlEmail } from './render_html_email'

export async function sendWithResend(options: {
  apiKey: string
  from: string
  to: string
  replyTo: string
  email: string
  websiteType: string
  message: string
}): Promise<void> {
  const { apiKey, from, to, replyTo, email, websiteType, message } = options
  const res = await fetch('https://api.resend.com/emails', {
    method: 'POST',
    headers: {
      Authorization: `Bearer ${apiKey}`,
      'Content-Type': 'application/json',
    },
    body: JSON.stringify({
      from,
      to: [to],
      reply_to: replyTo,
      subject: `New Contact Form Submission - ${email}`,
      html: renderHtmlEmail(email, websiteType, message),
    }),
  })
  if (!res.ok) {
    const text = await res.text()
    throw new Error(`Resend API error (${res.status}): ${text}`)
  }
}
