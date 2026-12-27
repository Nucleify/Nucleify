export const WEBSITE_TYPES = new Set(['landing', 'business', 'blog', 'help'])
export const WEBSITE_TYPE_LABELS: Record<string, string> = {
  landing: 'Open source / eval',
  business: 'Contribute',
  blog: 'Consulting',
  help: 'Other',
}
export const MAX_MESSAGE = 4000
export const EMAIL_RE = /^[^\s@]+@[^\s@]+\.[^\s@]+$/
