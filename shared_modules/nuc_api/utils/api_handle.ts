import { apiRequest } from './api_request'
import { resolveApiHandleData } from './resolve_api_handle_data'
import { apiErrors } from './use_api_errors'

import type { HttpMethodType } from '../types/http/functions'
import type { ApiHandleOptionsInterface } from '../types/request/interfaces'

export async function apiHandle<T>({
  url,
  method = 'GET' as HttpMethodType,
  data = null,
  id = null,
  setLoading,
  onSuccess,
}: ApiHandleOptionsInterface<T>): Promise<void> {
  try {
    setLoading?.(true)

    const response = await apiRequest<T>(url, method, data, id)
    await onSuccess(resolveApiHandleData<T>(response))
  } catch (error) {
    apiErrors(error)
  } finally {
    setLoading?.(false)
  }
}
