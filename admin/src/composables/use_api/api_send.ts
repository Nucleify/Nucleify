import { apiRequest } from '@shared_modules'
import type { ApiEnvelope } from './types'
import { unwrap } from './unwrap'

export async function apiSend<T>(
  path: string,
  method: 'GET' | 'POST' | 'PUT' | 'PATCH' | 'DELETE' = 'GET',
  data?: object | null
): Promise<T> {
  return unwrap(await apiRequest<ApiEnvelope<T>>(path, method, data ?? null))
}
