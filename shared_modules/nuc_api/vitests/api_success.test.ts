import { beforeEach, describe, expect, it, vi } from 'vitest'

import { apiSuccess } from '../utils/api_success'
import * as nucleifyMod0 from '../utils/use_toast'

describe('apiSuccess', () => {
  let flashToast: ReturnType<typeof vi.spyOn>

  beforeEach(() => {
    flashToast = vi.spyOn(nucleifyMod0, 'flashToast').mockImplementation(() => {
      //
    })
  })

  it('calls flashToast with response message', async () => {
    await apiSuccess({ message: 'ok' })
    expect(flashToast).toHaveBeenCalledWith('ok', 'success')
  })

  it('calls flashToast with default message', async () => {
    await apiSuccess()
    expect(flashToast).toHaveBeenCalledWith(
      'Operation completed successfully',
      'success'
    )
  })

  it('calls getData if provided', async () => {
    const getData = vi.fn()
    await apiSuccess({}, getData)
    expect(getData).toHaveBeenCalled()
  })

  it('calls close if provided', async () => {
    const close = vi.fn()
    await apiSuccess({}, undefined, close, 'edit')
    expect(close).toHaveBeenCalledWith('edit')
  })
})
