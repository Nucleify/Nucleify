import type { HomeContactPayload } from './types'

import { flashToast } from '../../../nuc_api/utils/use_toast'
import { NUC_HOME_COPY } from '../../cms/defaults/content/home'

export async function submitHomeContactForm(
  payload: HomeContactPayload
): Promise<{ ok: true; message: string } | { ok: false; message: string }> {
  try {
    const response = await fetch('/api/contact-form', {
      method: 'POST',
      headers: {
        Accept: 'application/json',
        'Content-Type': 'application/json',
      },
      body: JSON.stringify(payload),
    })

    const body = (await response.json().catch(() => null)) as {
      success?: boolean
      message?: string
      error?: string
      data?: { error?: string; message?: string }
    } | null

    if (!response.ok) {
      const message =
        body?.data?.error ||
        body?.error ||
        body?.message ||
        NUC_HOME_COPY.closeErrorGeneric
      flashToast(message, 'error')
      return { ok: false, message }
    }

    const message = body?.message || NUC_HOME_COPY.closeSuccess
    flashToast(message, 'success')
    return { ok: true, message }
  } catch {
    const message = NUC_HOME_COPY.closeErrorGeneric
    flashToast(message, 'error')
    return { ok: false, message }
  }
}
