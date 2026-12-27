import { apiSend } from './api_send'

export function apiGet<T>(path: string): Promise<T> {
  return apiSend<T>(path, 'GET')
}
