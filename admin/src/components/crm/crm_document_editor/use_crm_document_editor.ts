import { extractPlaceholders, type NucCrmDocumentInterface } from 'nuc_crm'
import { computed, reactive, ref, watch } from 'vue'
import type { CrmDocumentEditorEmit, CrmDocumentEditorProps } from './types'

import { apiRequest, flashToast, resolveApiHandleData } from '@shared_modules'

export function useCrmDocumentEditor(
  props: CrmDocumentEditorProps,
  emit: CrmDocumentEditorEmit
) {
  const saving = ref(false)
  const error = ref('')
  const file = ref<File | null>(null)
  const form = reactive({ title: '', description: '', html: '' })

  const placeholders = computed(() => extractPlaceholders(form.html))

  watch(
    () => props.open,
    (open) => {
      if (!open) return
      form.title = props.document?.title ?? ''
      form.description = props.document?.description ?? ''
      form.html = props.document?.html_template ?? ''
      file.value = null
      error.value = ''
    }
  )

  function onFile(event: Event) {
    file.value = (event.target as HTMLInputElement).files?.[0] ?? null
  }

  function readBase64(source: File): Promise<string> {
    return new Promise((resolve, reject) => {
      const reader = new FileReader()
      reader.onload = () => resolve(String(reader.result ?? ''))
      reader.onerror = () => reject(reader.error)
      reader.readAsDataURL(source)
    })
  }

  async function save() {
    if (saving.value) return
    if (!form.title.trim()) {
      error.value = 'Title is required.'
      return
    }
    saving.value = true
    error.value = ''
    try {
      let saved: NucCrmDocumentInterface
      if (props.document) {
        saved = resolveApiHandleData<NucCrmDocumentInterface>(await apiRequest<NucCrmDocumentInterface>(
          `/api/admin/crm/documents/${props.document.id}`,
          'PATCH',
          {
            title: form.title,
            description: form.description,
            ...(props.document.kind === 'html'
              ? { htmlTemplate: form.html }
              : {}),
          }
        ))
      } else if (props.kind === 'html') {
        saved = resolveApiHandleData<NucCrmDocumentInterface>(await apiRequest<NucCrmDocumentInterface>(
          '/api/admin/crm/documents',
          'POST',
          {
            kind: 'html',
            title: form.title,
            description: form.description,
            htmlTemplate: form.html,
          }
        ))
      } else {
        if (!file.value) {
          error.value = 'Choose a PDF file.'
          return
        }
        saved = resolveApiHandleData<NucCrmDocumentInterface>(await apiRequest<NucCrmDocumentInterface>(
          '/api/admin/crm/documents',
          'POST',
          {
            kind: 'pdf',
            title: form.title,
            description: form.description,
            fileName: file.value.name,
            fileBase64: await readBase64(file.value),
          }
        ))
      }
      flashToast('Document saved.', 'success')
      emit('saved', saved)
    } catch (e) {
      error.value = e instanceof Error ? e.message : 'Could not save document.'
    } finally {
      saving.value = false
    }
  }

  return { saving, error, file, form, placeholders, onFile, save }
}
