import { EMAIL_RE, MAX_MESSAGE, WEBSITE_TYPES } from './constants'
import type { HomeContactValidation } from './types'

import { NUC_HOME_COPY } from '../../cms/defaults/content/home'

export function validateHomeContactForm(input: {
  email: string
  websiteType: string
  message?: string
}): HomeContactValidation | null {
  const errors: HomeContactValidation = {}
  const email = String(input.email ?? '')
    .trim()
    .toLowerCase()

  if (!email || !EMAIL_RE.test(email) || email.length > 255) {
    errors.email = NUC_HOME_COPY.closeErrorEmail
  }

  if (!WEBSITE_TYPES.has(String(input.websiteType ?? ''))) {
    errors.website_type = NUC_HOME_COPY.closeErrorType
  }

  const message = String(input.message ?? '').trim()
  if (message.length > MAX_MESSAGE) {
    errors.message = NUC_HOME_COPY.closeErrorMessage
  }

  return Object.keys(errors).length ? errors : null
}
