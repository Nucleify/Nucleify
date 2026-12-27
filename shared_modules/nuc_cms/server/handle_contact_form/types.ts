export type ContactFormRuntimeConfig = {
  resendKey: string
  from: string
  recipient: string
  supabaseUrl?: string
  serviceKey?: string
  /** Admin also mirrors into `cms_contact_submissions`. */
  mirrorCmsInbox?: boolean
}

export type ContactFormError = {
  ok: false
  statusCode: number
  statusMessage: string
  data: Record<string, unknown>
}

export type ContactFormOk = {
  ok: true
  body: { success: true; message: string }
}
