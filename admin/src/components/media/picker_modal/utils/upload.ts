import type { MediaRow } from '../types'
import type { Ctx } from '../types'

import { apiRequest, flashToast, resolveApiHandleData } from '@shared_modules'

export async function upload(ctx: Ctx) {
  if (!ctx.pendingFile.value) {
    flashToast('Choose a file to upload.', 'error')
    return
  }
  ctx.uploading.value = true
  ctx.uploadError.value = ''
  try {
    const contentBase64 = await ctx.readAsBase64(ctx.pendingFile.value)
    const created = resolveApiHandleData<MediaRow>(await apiRequest<MediaRow>('/api/admin/media', 'POST', {
      filename: ctx.pendingFile.value.name,
      mime: ctx.pendingFile.value.type || 'application/octet-stream',
      size: ctx.pendingFile.value.size,
      alt: ctx.alt.value,
      contentBase64,
    }))
    ctx.setPending(null)
    ctx.alt.value = ''
    if (ctx.fileInput.value) ctx.fileInput.value.value = ''
    flashToast('Uploaded.', 'success')
    if (created?.id) {
      ctx.emit('select', created.id)
      return
    }
    await ctx.loadLibrary()
    ctx.tab.value = 'library'
  } catch (e) {
    ctx.uploadError.value =
      e instanceof Error ? e.message : 'Upload failed'
    flashToast(typeof e === 'string' ? e : (e instanceof Error && e.message ? e.message : "Couldn't upload. Check the file and try again."), 'error')
  } finally {
    ctx.uploading.value = false
  }
}
