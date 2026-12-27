import type { SupabaseClient } from '@supabase/supabase-js'

import type { ApiAuthRoute } from 'nuc_api'
import {
  apiBody,
  apiError,
  fromSupabaseError,
  readJsonBody,
  whenAuth,
} from 'nuc_api'

import {
  crmGate,
  isUuid,
  readCrmSetting,
  resolveAuthorName,
  writeCrmSetting,
} from './crm_context'

import { CRM_DOCUMENTS_BUCKET } from '../../constants/crm'
import type { NucCrmDocumentInterface } from '../../types/crm'
import {
  extractPlaceholders,
  renderHtmlTemplate,
  slugifyFileName,
} from '../../utils/documents'

const MAX_HTML_BYTES = 512 * 1024
const MAX_PDF_BYTES = 10 * 1024 * 1024
const SEEDED_KEY = 'documents_seeded'

type DocumentSeed = Pick<
  NucCrmDocumentInterface,
  | 'title'
  | 'kind'
  | 'description'
  | 'file_name'
  | 'html_template'
  | 'placeholders'
>

async function loadDefaultDocuments(): Promise<DocumentSeed[]> {
  const mod = await import('./default_documents.json')
  return (mod.default ?? mod) as unknown as DocumentSeed[]
}

async function insertMissingDefaults(
  supabase: SupabaseClient
): Promise<{ restored: number; total: number; error: string | null }> {
  const defaults = await loadDefaultDocuments()
  const { data, error } = await supabase.from('crm_documents').select('title')
  if (error)
    return { restored: 0, total: defaults.length, error: error.message }
  const existing = new Set((data ?? []).map((row) => String(row.title)))
  const missing = defaults.filter((doc) => !existing.has(doc.title))
  if (missing.length) {
    const insert = await supabase.from('crm_documents').insert(missing)
    if (insert.error) {
      return {
        restored: 0,
        total: defaults.length,
        error: insert.error.message,
      }
    }
  }
  return { restored: missing.length, total: defaults.length, error: null }
}

function sanitizeFileName(raw: string, ext: 'html' | 'pdf'): string {
  const cleaned = raw
    .trim()
    .replaceAll(/[^a-zA-Z0-9._-]/g, '-')
    .replaceAll(/-+/g, '-')
  if (!cleaned) return `document.${ext}`
  return cleaned.toLowerCase().endsWith(`.${ext}`)
    ? cleaned
    : `${cleaned}.${ext}`
}

function decodeBase64(value: string): Uint8Array | null {
  try {
    const binary = atob(value.replace(/^data:[^,]*,/, ''))
    const bytes = new Uint8Array(binary.length)
    for (let i = 0; i < binary.length; i++) bytes[i] = binary.charCodeAt(i)
    return bytes
  } catch {
    return null
  }
}

/** Seeds the default HTML templates the first time the library is opened. */
export const handleCrmDocumentsList: ApiAuthRoute = whenAuth(
  { method: 'GET', len: 3, path: ['admin', 'crm', 'documents'] },
  async (ctx, userId) => {
    const denied = await crmGate(ctx, userId, 'crm.read')
    if (denied) return denied
    const seeded = await readCrmSetting<boolean>(ctx.supabase, SEEDED_KEY)
    if (!seeded) {
      const result = await insertMissingDefaults(ctx.supabase)
      if (!result.error) {
        await writeCrmSetting(ctx.supabase, SEEDED_KEY, true, 'system')
      }
    }
    const { data, error } = await ctx.supabase
      .from('crm_documents')
      .select('*')
      .order('created_at', { ascending: true })
    if (error) return fromSupabaseError(error)
    return apiBody({ data: data ?? [] })
  }
)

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
    if (!title) return apiError(400, 'Document title is required.')

    if (body.kind === 'html') {
      const html = String(body.htmlTemplate ?? '').trim()
      if (!html) return apiError(400, 'HTML template content is required.')
      if (new TextEncoder().encode(html).byteLength > MAX_HTML_BYTES) {
        return apiError(400, 'HTML template must not exceed 512 KB.')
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
      if (error) return fromSupabaseError(error)
      return apiBody({ data }, 201)
    }

    if (body.kind !== 'pdf') {
      return apiError(400, 'Document kind must be pdf or html.')
    }
    const bytes = decodeBase64(String(body.fileBase64 ?? ''))
    if (!bytes || bytes.byteLength === 0 || bytes.byteLength > MAX_PDF_BYTES) {
      return apiError(400, 'PDF file must be between 1 byte and 10 MB.')
    }
    if (new TextDecoder().decode(bytes.subarray(0, 5)) !== '%PDF-') {
      return apiError(400, 'Uploaded file is not a valid PDF document.')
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
    if (upload.error) return apiError(500, upload.error.message)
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
      return fromSupabaseError(error)
    }
    return apiBody({ data }, 201)
  }
)

export const handleCrmDocumentPatch: ApiAuthRoute = whenAuth(
  { method: 'PATCH', len: 4, path: ['admin', 'crm', 'documents'] },
  async (ctx, userId) => {
    const denied = await crmGate(ctx, userId, 'crm.documents.write')
    if (denied) return denied
    const id = ctx.segments[3]
    if (!isUuid(id)) return apiError(400, 'Invalid document id.')
    const body = await readJsonBody(ctx)
    const { data: doc } = await ctx.supabase
      .from('crm_documents')
      .select('kind')
      .eq('id', id)
      .maybeSingle()
    if (!doc) return apiError(404, 'Document not found.')
    const updates: Record<string, unknown> = {
      updated_at: new Date().toISOString(),
    }
    if (body.title !== undefined) {
      const title = String(body.title ?? '')
        .trim()
        .slice(0, 200)
      if (!title) return apiError(400, 'Document title is required.')
      updates.title = title
    }
    if (body.description !== undefined) {
      updates.description = String(body.description ?? '')
        .trim()
        .slice(0, 1000)
    }
    if (body.htmlTemplate !== undefined) {
      if (doc.kind !== 'html') {
        return apiError(400, 'Only HTML documents can be edited.')
      }
      const html = String(body.htmlTemplate ?? '').trim()
      if (!html) return apiError(400, 'HTML template content is required.')
      if (new TextEncoder().encode(html).byteLength > MAX_HTML_BYTES) {
        return apiError(400, 'HTML template must not exceed 512 KB.')
      }
      updates.html_template = html
      updates.placeholders = extractPlaceholders(html)
    }
    const { data, error } = await ctx.supabase
      .from('crm_documents')
      .update(updates)
      .eq('id', id)
      .select('*')
      .single()
    if (error) return fromSupabaseError(error)
    return apiBody({ data })
  }
)

export const handleCrmDocumentDelete: ApiAuthRoute = whenAuth(
  { method: 'DELETE', len: 4, path: ['admin', 'crm', 'documents'] },
  async (ctx, userId) => {
    const denied = await crmGate(ctx, userId, 'crm.documents.write')
    if (denied) return denied
    const id = ctx.segments[3]
    if (!isUuid(id)) return apiError(400, 'Invalid document id.')
    const { data: doc } = await ctx.supabase
      .from('crm_documents')
      .select('storage_path')
      .eq('id', id)
      .maybeSingle()
    if (!doc) return apiError(404, 'Document not found.')
    const { error } = await ctx.supabase
      .from('crm_documents')
      .delete()
      .eq('id', id)
    if (error) return fromSupabaseError(error)
    if (doc.storage_path) {
      await ctx.supabase.storage
        .from(CRM_DOCUMENTS_BUCKET)
        .remove([String(doc.storage_path)])
    }
    return apiBody({ data: { deleted: true } })
  }
)

/** HTML: rendered with `values`; PDF: 5-minute signed URL. */
export const handleCrmDocumentPreview: ApiAuthRoute = whenAuth(
  {
    method: 'POST',
    len: 5,
    path: ['admin', 'crm', 'documents', undefined, 'preview'],
  },
  async (ctx, userId) => {
    const denied = await crmGate(ctx, userId, 'crm.read')
    if (denied) return denied
    const id = ctx.segments[3]
    if (!isUuid(id)) return apiError(400, 'Invalid document id.')
    const body = await readJsonBody(ctx)
    const { data, error } = await ctx.supabase
      .from('crm_documents')
      .select('*')
      .eq('id', id)
      .maybeSingle()
    if (error) return fromSupabaseError(error)
    if (!data) return apiError(404, 'Document not found.')
    const doc = data as NucCrmDocumentInterface
    if (doc.kind === 'html') {
      const raw = (body.values ?? {}) as Record<string, unknown>
      const values: Record<string, string> = {}
      for (const [key, value] of Object.entries(raw)) {
        values[key] = String(value ?? '').slice(0, 1000)
      }
      return apiBody({
        data: {
          kind: 'html',
          html: renderHtmlTemplate(doc.html_template ?? '', values),
          fileName: doc.file_name,
        },
      })
    }
    if (!doc.storage_path) return apiError(404, 'Stored PDF path is missing.')
    const signed = await ctx.supabase.storage
      .from(CRM_DOCUMENTS_BUCKET)
      .createSignedUrl(doc.storage_path, 300)
    if (signed.error || !signed.data) {
      return apiError(500, signed.error?.message ?? 'Could not create link.')
    }
    return apiBody({
      data: {
        kind: 'pdf',
        url: signed.data.signedUrl,
        fileName: doc.file_name,
      },
    })
  }
)

export const handleCrmDocumentsReset: ApiAuthRoute = whenAuth(
  { method: 'POST', len: 4, path: ['admin', 'crm', 'documents', 'reset'] },
  async (ctx, userId) => {
    const denied = await crmGate(ctx, userId, 'crm.documents.write')
    if (denied) return denied
    const result = await insertMissingDefaults(ctx.supabase)
    if (result.error) return apiError(500, result.error)
    const author = await resolveAuthorName(ctx.supabase, userId)
    await writeCrmSetting(ctx.supabase, SEEDED_KEY, true, author)
    return apiBody({ data: { restored: result.restored, total: result.total } })
  }
)
