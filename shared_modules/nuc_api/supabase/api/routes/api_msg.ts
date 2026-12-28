import { type ApiHandlerResult, apiBody } from '../response'

export function apiMsg(message: string): ApiHandlerResult {
  return apiBody({ message })
}
