import { apiErrors } from './api_errors'

import type { UseApiErrorsInterface } from '../../types/errors/interfaces'

export function useApiErrors(): UseApiErrorsInterface {
  return { apiErrors }
}
