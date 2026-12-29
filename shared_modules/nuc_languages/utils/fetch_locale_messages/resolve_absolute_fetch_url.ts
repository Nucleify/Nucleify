import { resolveServerOrigin } from './resolve_server_origin'

export async function resolveAbsoluteFetchUrl(url: string): Promise<string> {
  if (/^https?:\/\//i.test(url)) return url

  const origin = await resolveServerOrigin()
  if (origin) {
    return `${origin}${url}`
  }

  return url
}
