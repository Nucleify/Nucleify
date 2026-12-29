import type { ApiContext } from 'nuc_api'

import type { CrmEnv } from './types'

import { useRuntimeConfig } from 'nitropack/runtime'

export function readCrmEnv(ctx: ApiContext): CrmEnv {
  let config: Record<string, unknown> = {}
  try {
    config = useRuntimeConfig(ctx.event) as Record<string, unknown>
  } catch {
    config = {}
  }
  const pick = (key: string, env: string) =>
    String(config[key] || process.env[env] || '').trim()
  return {
    resendKey: pick('authEmailResendKey', 'AUTH_EMAIL_RESEND_KEY'),
    from: pick('authEmailFrom', 'AUTH_EMAIL_FROM'),
    replyTo: pick('contactFormRecipient', 'CONTACT_FORM_EMAIL'),
    knowledgeApiToken: pick('knowledgeApiToken', 'NUXT_KNOWLEDGE_API_TOKEN'),
  }
}
