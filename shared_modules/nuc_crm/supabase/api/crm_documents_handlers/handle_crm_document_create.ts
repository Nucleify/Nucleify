import type { ApiAuthRoute } from 'nuc_api'
import { readJsonBody, useApiStatus, whenAuth } from 'nuc_api'

import { MAX_HTML_BYTES, MAX_PDF_BYTES } from './constants'
import { decodeBase64 } from './decode_base64'
import { sanitizeFileName } from './sanitize_file_name'
import { crmGate } from '../crm_context'

import { CRM_DOCUMENTS_BUCKET } from '../../../constants/crm'
import { extractPlaceholders, slugifyFileName } from '../../../utils/documents'

export const handleCrmDocumentCreate: ApiAuthRoute = whenAuth(
  { method: 'POST', len: 3, path: ['admin', 'crm', 'documents'] },
  async (ctx, userId) => {
    const denied = await crmGate(ctx, userId, 'crm.documents.write')
    if (denied) return denied
    const body = await readJsonBody(ctx)
    const title = String(body.title ?? '')
      .trim()
      .slice(0, 200)
    const description = String(body.description ?? '')
      .trim()
      .slice(0, 1000)
    if (!title)
      return useApiStatus({
        kind: 'error',
        status: 400,
        error: 'Document title is required.',
      })

    if (body.kind === 'html') {
      const html = String(body.htmlTemplate ?? '').trim()
      if (!html)
        return useApiStatus({
          kind: 'error',
          status: 400,
          error: 'HTML template content is required.',
        })
      if (new TextEncoder().encode(html).byteLength > MAX_HTML_BYTES) {
        return useApiStatus({
          kind: 'error',
          status: 400,
          error: 'HTML template must not exceed 512 KB.',
        })
      }
      const { data, error } = await ctx.supabase
        .from('crm_documents')
        .insert({
          title,
          kind: 'html',
          description,
          html_template: html,
          placeholders: extractPlaceholders(html),
          file_name: sanitizeFileName(
            String(body.fileName ?? '') || slugifyFileName(title, 'html'),
            'html'
          ),
        })
        .select('*')
        .single()
      if (error) return useApiStatus({ kind: 'supabase', supabase: error })
      return useApiStatus({ kind: 'body', body: { data }, status: 201 })
    }

    if (body.kind !== 'pdf') {
      return useApiStatus({
        kind: 'error',
        status: 400,
        error: 'Document kind must be pdf or html.',
      })
    }
    const bytes = decodeBase64(String(body.fileBase64 ?? ''))
    if (!bytes || bytes.byteLength === 0 || bytes.byteLength > MAX_PDF_BYTES) {
      return useApiStatus({
        kind: 'error',
        status: 400,
        error: 'PDF file must be between 1 byte and 10 MB.',
      })
    }
    if (new TextDecoder().decode(bytes.subarray(0, 5)) !== '%PDF-') {
      return useApiStatus({
        kind: 'error',
        status: 400,
        error: 'Uploaded file is not a valid PDF document.',
      })
    }
    const fileName = sanitizeFileName(
      String(body.fileName ?? '') || slugifyFileName(title, 'pdf'),
      'pdf'
    )
    const storagePath = `${Date.now()}-${fileName}`
    const upload = await ctx.supabase.storage
      .from(CRM_DOCUMENTS_BUCKET)
      .upload(storagePath, bytes, {
        contentType: 'application/pdf',
        upsert: true,
      })
    if (upload.error)
      return useApiStatus({
        kind: 'error',
        status: 500,
        error: upload.error.message,
      })
    const { data, error } = await ctx.supabase
      .from('crm_documents')
      .insert({
        title,
        kind: 'pdf',
        description,
        storage_path: storagePath,
        file_name: fileName,
      })
      .select('*')
      .single()
    if (error) {
      await ctx.supabase.storage
        .from(CRM_DOCUMENTS_BUCKET)
        .remove([storagePath])
      return useApiStatus({ kind: 'supabase', supabase: error })
    }
    return useApiStatus({ kind: 'body', body: { data }, status: 201 })
  }
)
