export function sanitizeHeadingHtml(html: string): string {
  return html.replace(/<\/?(?!code\b|em\b|strong\b)(\w+)[^>]*>/gi, '').trim()
}
