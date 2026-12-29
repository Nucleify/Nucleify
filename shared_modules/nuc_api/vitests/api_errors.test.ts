import { beforeEach, describe, expect, it, vi } from 'vitest'

import { apiErrors } from '../utils/api_errors'
import * as toastMod from '../utils/use_toast'

describe('apiErrors', () => {
  let flashToast: ReturnType<typeof vi.spyOn>

  beforeEach(() => {
    flashToast = vi.spyOn(toastMod, 'flashToast').mockImplementation(() => {
      //
    })
    vi.stubGlobal('document', {
      querySelector: vi.fn().mockReturnValue({ classList: { add: vi.fn() } }),
      querySelectorAll: vi.fn().mockReturnValue([]),
    })
  })

  it('flashes a toast and rethrows the error', () => {
    const error = new Error('fail')
    expect(() => apiErrors(error)).toThrow(error)
    expect(flashToast).toHaveBeenCalledWith('fail', 'error')
  })
})
