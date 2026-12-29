import { useApiStatus } from '../response'

import type { ApiHandlerResult } from '../../../types/context'

export function fromGatewayError<T>(
  result: T | { error: string; status: number }
): T | ApiHandlerResult {
  if (result && typeof result === 'object' && 'error' in result) {
    return useApiStatus({
      kind: 'scope',
      scope: result as { error: string; status: number },
    })
  }
  return result as T
}
