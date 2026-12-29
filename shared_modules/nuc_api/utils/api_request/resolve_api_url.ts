import { API_PATH_PREFIX } from './constants'

export function resolveApiUrl(url: string): string {
  if (/^https?:\/\//i.test(url)) {
    return url
  }

  let path = url.startsWith('/') ? url : `/${url}`

  if (path === API_PATH_PREFIX || path.startsWith(`${API_PATH_PREFIX}/`)) {
    return path
  }

  let envBase = ''
  try {
    envBase = process.env.NEXT_PUBLIC_API_URL?.replace(/\/$/, '') || ''
  } catch {
    envBase = ''
  }
  if (envBase && /^https?:\/\//i.test(envBase)) {
    return `${envBase}${path}`
  }

  return `${API_PATH_PREFIX}${path}`
}
