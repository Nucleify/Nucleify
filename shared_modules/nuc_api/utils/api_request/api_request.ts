import { buildRequestUrl } from './build_request_url'
import { getBrowserCookieValue } from './get_browser_cookie_value'
import { parseApiError } from './parse_api_error'
import { inflightGetRequests } from './state'

import { getSupabaseAccessToken } from '../../supabase/client'
import type { HttpMethodType } from '../../types/http/functions'
import type { ApiResponseType } from '../../types/response/variables'

export async function apiRequest<T>(
  url: string,
  method: HttpMethodType = 'GET',
  data: object | FormData | null = null,
  id: string | number | null = null,
  params: Record<string, unknown> = {}
): Promise<ApiResponseType<T>> {
  if (typeof window === 'undefined') {
    throw new Error('apiRequest must run in the browser')
  }

  const fetchUrl = buildRequestUrl(url, id, params)
  const isFormData = data instanceof FormData
  const xsrfTokenValue = getBrowserCookieValue('XSRF-TOKEN')

  if (method === 'GET') {
    const cached = inflightGetRequests.get(fetchUrl)
    if (cached) return cached as Promise<ApiResponseType<T>>
  }

  const headers: Record<string, string> = {
    Accept: 'application/json',
    'Referer-Slug': window.location.pathname,
  }

  if (!isFormData) {
    headers['Content-Type'] = 'application/json'
  }
  if (xsrfTokenValue) {
    headers['X-XSRF-TOKEN'] = xsrfTokenValue
  }

  try {
    const accessToken = await getSupabaseAccessToken()
    if (accessToken) {
      headers.Authorization = `Bearer ${accessToken}`
    }
  } catch {
    // Public routes must work without Supabase in the browser.
  }

  const body = isFormData ? data : data ? JSON.stringify(data) : undefined

  const requestPromise = (async () => {
    const response = await fetch(fetchUrl, {
      method,
      body,
      headers,
      credentials: 'include',
    })

    if (!response.ok) {
      let errorData: unknown = null
      try {
        errorData = await response.json()
      } catch {
        errorData = { error: response.statusText }
      }
      throw parseApiError(response, errorData)
    }

    return (await response.json()) as ApiResponseType<T>
  })()

  if (method === 'GET') {
    inflightGetRequests.set(
      fetchUrl,
      requestPromise as Promise<ApiResponseType<unknown>>
    )
    requestPromise.finally(() => {
      inflightGetRequests.delete(fetchUrl)
    })
  }

  return requestPromise
}
