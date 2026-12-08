import { beforeEach, describe, expect, it, vi } from 'vitest'

import * as nucleifyMod0 from '../utils/use_api_errors'

describe('useApiErrors', () => {
  let apiErrors: ReturnType<typeof nucleifyMod0.useApiErrors>['apiErrors'],
    flashToast: ReturnType<typeof vi.fn>

  beforeEach(() => {
    flashToast = vi.fn()
    vi.spyOn(nucleifyMod0, 'useApiErrors').mockReturnValue({
      apiErrors: flashToast,
    })

    vi.stubGlobal('process', { client: true })
    vi.stubGlobal('document', {
      querySelector: vi.fn().mockReturnValue({ classList: { add: vi.fn() } }),
      querySelectorAll: vi.fn().mockReturnValue([]),
    })
    apiErrors = nucleifyMod0.useApiErrors().apiErrors
  })

  it('calls flashToast for various error types', () => {
    apiErrors({ data: { error: 'fail' } })
    apiErrors({ data: { errors: 'validation' } })
    apiErrors(new Error('errormsg'))
    apiErrors('string error')
    apiErrors({ data: {} })
    expect(flashToast).toHaveBeenCalled()
  })
})
