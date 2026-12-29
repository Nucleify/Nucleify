import {
  getCrmDocumentLocale,
  leadLocale,
  type NucCrmDocumentInterface,
} from 'nuc_crm'
import { computed, onMounted, reactive, ref, watch } from 'vue'
import type { CrmLeadEstimateEmit, CrmLeadEstimateProps } from './types'

import { apiRequest, flashToast, resolveApiHandleData } from '@shared_modules'

export function useCrmLeadEstimate(
  props: CrmLeadEstimateProps,
  emit: CrmLeadEstimateEmit
) {
  const busy = ref<'' | 'generate' | 'send'>('')
  const documents = ref<NucCrmDocumentInterface[]>([])

  const form = reactive({
    source: '',
    target: '',
    size: 'M',
    price: '',
    scope: '',
    routes: '',
    extras: '',
    budget: '',
    documentId: '',
  })

  watch(
    () => props.lead.id,
    () => {
      const answers = props.lead.answers ?? {}
      form.source = answers.source ?? ''
      form.target = answers.target ?? ''
      form.size = props.lead.size ?? 'M'
      form.price = ''
      form.scope = answers.surfaces ?? ''
      form.routes = answers.routes ?? ''
      form.extras = ''
      form.budget = answers.budget ?? ''
      pickDefaultTemplate()
    },
    { immediate: true }
  )

  const templateOptions = computed(() => [
    { label: 'Built-in summary', value: '' },
    ...documents.value
      .filter((doc) => doc.kind === 'html')
      .map((doc) => ({ label: doc.title, value: doc.id })),
  ])

  function pickDefaultTemplate() {
    const locale = leadLocale(props.lead)
    const match = documents.value.find(
      (doc) =>
        doc.kind === 'html' &&
        doc.placeholders.includes('price') &&
        getCrmDocumentLocale(doc) === locale
    )
    form.documentId = match?.id ?? ''
  }

  onMounted(async () => {
    try {
      documents.value =
        (resolveApiHandleData<NucCrmDocumentInterface[]>(await apiRequest<NucCrmDocumentInterface[]>(
          '/api/admin/crm/documents'
        ))) ?? []
      pickDefaultTemplate()
    } catch {
      documents.value = []
    }
  })

  async function submit(mode: 'generate' | 'send') {
    if (!form.source || !form.target) {
      flashToast('Choose source and target frameworks.', 'error')
      return
    }
    busy.value = mode
    try {
      const result = resolveApiHandleData<{
        quoteRef: string
        sent: boolean
        error?: string | null
      }>(await apiRequest<{
        quoteRef: string
        sent: boolean
        error?: string | null
      }>(`/api/admin/crm/leads/${props.lead.id}/estimate`, 'POST', {
        ...form,
        mode,
      }))
      if (mode === 'send' && !result?.sent) {
        flashToast(result?.error || 'Estimate generated but not sent.', 'error')
      } else {
        flashToast(mode === 'send'
            ? `Estimate ${result?.quoteRef} sent.`
            : `Estimate ${result?.quoteRef} generated.`, 'success')
      }
      emit('changed')
    } catch (e) {
      flashToast(typeof e === 'string' ? e : (e instanceof Error && e.message ? e.message : "Couldn't generate the estimate. Try again."), 'error')
    } finally {
      busy.value = ''
    }
  }

  async function openStored() {
    try {
      const result = resolveApiHandleData<{ url: string }>(await apiRequest<{ url: string }>(
        `/api/admin/crm/leads/${props.lead.id}/estimate`
      ))
      if (result?.url) window.open(result.url, '_blank', 'noopener')
    } catch (e) {
      flashToast(typeof e === 'string' ? e : (e instanceof Error && e.message ? e.message : "Couldn't open the estimate."), 'error')
    }
  }

  return { busy, documents, form, templateOptions, submit, openStored }
}
