export function normalizeMarkdownPath(rawPath: string): string {
  const trimmed = rawPath.replace(/\/+$/, '') || '/'
  const withoutLocale = trimmed.replace(/^\/(en|pl|vn)(?=\/|$)/, '') || '/'
  return withoutLocale === '/home' ? '/' : withoutLocale
}
