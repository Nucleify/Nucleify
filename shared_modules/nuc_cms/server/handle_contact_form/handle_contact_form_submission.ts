import { createClient } from '@supabase/supabase-js'

import {
  contactSubmissionToLead,
  createCrmLead,
} from 'nuc_crm/supabase/api/crm_lead_store'

import { EMAIL_RE, MAX_MESSAGE, WEBSITE_TYPES } from './constants'
import { sendWithResend } from './send_with_resend'
import type {
  ContactFormError,
  ContactFormOk,
  ContactFormRuntimeConfig,
} from './types'
import { validationError } from './validation_error'

/** Shared contact-form POST body handling (web + admin Nitro routes). */
export async function handleContactFormSubmission(
  raw: Record<string, unknown> | null,
  config: ContactFormRuntimeConfig
): Promise<ContactFormOk | ContactFormError> {
  const {
    resendKey,
    from,
    recipient,
    supabaseUrl,
    serviceKey,
    mirrorCmsInbox,
  } = config

  if (!resendKey || !from || !recipient) {
    return {
      ok: false,
      statusCode: 503,
      statusMessage: 'Email service not configured.',
      data: {
        success: false,
        error: 'Email service not configured.',
      },
    }
  }

  const email = String(raw?.email ?? '')
    .trim()
    .toLowerCase()
  const message = String(raw?.message ?? '').trim()
  const websiteType = String(raw?.website_type ?? '').trim()

  if (!email) return validationError('email', 'Email is required.')
  if (!EMAIL_RE.test(email) || email.length > 255) {
    return validationError('email', 'Please enter a valid email address.')
  }
  if (!WEBSITE_TYPES.has(websiteType)) {
    return validationError(
      'website_type',
      'Please select a valid website type.'
    )
  }
  if (message.length > MAX_MESSAGE) {
    return validationError('message', 'Message is too long.')
  }

  if (supabaseUrl && serviceKey) {
    const supabase = createClient(supabaseUrl, serviceKey, {
      auth: { persistSession: false, autoRefreshToken: false },
    })
    const { error: insertError } = await supabase
      .from('contact_form_submissions')
      .insert({ email, website_type: websiteType })
    if (insertError) {
      return {
        ok: false,
        statusCode: 500,
        statusMessage: insertError.message,
        data: {
          success: false,
          error: 'Failed to save submission. Please try again later.',
        },
      }
    }
    let submissionId: string | null = null
    if (mirrorCmsInbox) {
      const { data: mirrored } = await supabase
        .from('cms_contact_submissions')
        .insert({
          name: '',
          email,
          type: websiteType,
          message,
          status: 'new',
          meta: { source: 'contact-form' },
        })
        .select('id')
        .maybeSingle()
      submissionId = mirrored?.id ? String(mirrored.id) : null
    }
    // A CRM failure must never fail the visitor's submission.
    try {
      await createCrmLead(
        supabase,
        contactSubmissionToLead({
          id: submissionId,
          email,
          type: websiteType,
          message,
        }),
        'contact-form'
      )
    } catch {
      // ignored: lead can still be created from the contact inbox
    }
  }

  try {
    await sendWithResend({
      apiKey: resendKey,
      from,
      to: recipient,
      replyTo: email,
      email,
      websiteType,
      message,
    })
  } catch (e) {
    const msg = e instanceof Error ? e.message : 'Resend failed'
    return {
      ok: false,
      statusCode: 502,
      statusMessage: msg,
      data: {
        success: false,
        error: 'Failed to send message. Please try again later.',
      },
    }
  }

  return {
    ok: true,
    body: {
      success: true,
      message: 'Your message has been sent successfully!',
    },
  }
}
