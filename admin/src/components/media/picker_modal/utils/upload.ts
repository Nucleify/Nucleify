import { adminApiSend } from '../../../../composables/use_api'
import type { MediaRow } from '../index.vue'
import type { Ctx } from './context'

export async function upload(ctx: Ctx) {
  if (!ctx.pendingFile.value) {
    ctx.toast.error('Choose a file to upload.')
    return
  }
  ctx.uploading.value = true
  ctx.uploadError.value = ''
  try {
    const contentBase64 = await ctx.readAsBase64(ctx.pendingFile.value)
    const created = await adminApiSend<MediaRow>('/api/admin/media', 'POST', {
      filename: ctx.pendingFile.value.name,
      mime: ctx.pendingFile.value.type || 'application/octet-stream',
      size: ctx.pendingFile.value.size,
      alt: ctx.alt.value,
      contentBase64,
    })
    ctx.setPending(null)
    ctx.alt.value = ''
    if (ctx.fileInput.value) ctx.fileInput.value.value = ''
    ctx.toast.success('Uploaded.')
    if (created?.id) {
      ctx.emit('select', created.id)
      return
    }
    await ctx.loadLibrary()
    ctx.tab.value = 'library'
  } catch (e) {
    ctx.uploadError.value =
      e instanceof Error ? e.message : 'Upload failed'
    ctx.toast.error(e, "Couldn't upload. Check the file and try again.")
  } finally {
    ctx.uploading.value = false
  }
}
