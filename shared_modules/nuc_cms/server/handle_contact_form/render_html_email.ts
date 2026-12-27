import { WEBSITE_TYPE_LABELS } from './constants'
import { escapeHtml } from './escape_html'

export function renderHtmlEmail(
  email: string,
  websiteType: string,
  message: string
): string {
  const safeEmail = escapeHtml(email)
  const formattedType =
    WEBSITE_TYPE_LABELS[websiteType] ||
    websiteType.charAt(0).toUpperCase() + websiteType.slice(1)
  const safeType = escapeHtml(formattedType)
  const safeMessage = escapeHtml(message).replace(/\n/g, '<br>')
  const now = new Date().toISOString().replace('T', ' ').slice(0, 19)

  return `<!DOCTYPE html>
<html lang="en">
<head><meta charset="UTF-8"><title>New Contact Form Submission</title></head>
<body style="font-family:Segoe UI,Tahoma,Geneva,Verdana,sans-serif;line-height:1.6;color:#333;max-width:600px;margin:0 auto;padding:20px;background:#f5f5f5">
  <div style="background:#fff;border-radius:8px;padding:30px;box-shadow:0 2px 10px rgba(0,0,0,.1)">
    <div style="text-align:center;padding-bottom:20px;border-bottom:2px solid #10b981;margin-bottom:20px">
      <h1 style="color:#10b981;margin:0;font-size:24px">New Contact Form Submission</h1>
    </div>
    <div style="margin-bottom:15px">
      <span style="font-weight:600;color:#555;display:block;margin-bottom:5px">Email:</span>
      <div style="background:#f9f9f9;padding:12px;border-radius:4px;border-left:3px solid #10b981">
        <a href="mailto:${safeEmail}">${safeEmail}</a>
      </div>
    </div>
    <div style="margin-bottom:15px">
      <span style="font-weight:600;color:#555;display:block;margin-bottom:5px">What they need:</span>
      <div style="background:#f9f9f9;padding:12px;border-radius:4px;border-left:3px solid #10b981">${safeType}</div>
    </div>
    ${
      message
        ? `<div style="margin-bottom:15px">
      <span style="font-weight:600;color:#555;display:block;margin-bottom:5px">Message:</span>
      <div style="background:#f9f9f9;padding:12px;border-radius:4px;border-left:3px solid #10b981;white-space:pre-wrap">${safeMessage}</div>
    </div>`
        : ''
    }
    <div style="text-align:center;margin-top:30px;padding-top:20px;border-top:1px solid #eee;color:#888;font-size:12px">
      <p>This message was sent from the contact form on your website.</p>
      <p>Sent at: ${escapeHtml(now)}</p>
    </div>
  </div>
</body>
</html>`
}
