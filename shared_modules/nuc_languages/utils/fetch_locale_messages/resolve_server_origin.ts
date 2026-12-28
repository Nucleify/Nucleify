export async function resolveServerOrigin(): Promise<string | undefined> {
  if (typeof window !== 'undefined') {
    return window.location.origin
  }

  try {
    const { headers } = await import('next/headers')
    const headerList = await headers()
    const host =
      headerList.get('x-forwarded-host') ?? headerList.get('host') ?? ''
    if (host) {
      const protocol =
        headerList.get('x-forwarded-proto')?.split(',')[0]?.trim() ?? 'http'
      return `${protocol}://${host}`
    }
  } catch {
    // Not Next or outside a request (e.g. Nuxt, tests).
  }

  const envBase =
    process.env.NEXT_PUBLIC_APP_URL ||
    process.env.NUXT_PUBLIC_APP_URL ||
    process.env.APP_URL

  if (envBase) {
    return envBase.replace(/\/$/, '')
  }

  const port = process.env.PORT || process.env.NUXT_PORT || '3000'
  return `http://127.0.0.1:${port}`
}
