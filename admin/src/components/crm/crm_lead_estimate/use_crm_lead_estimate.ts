import { adminApiGet, adminApiSend, useAdminToast } from '@admin'
import {
  getCrmDocumentLocale,
  leadLocale,
  type NucCrmDocumentInterface,
} from 'nuc_crm'
import { computed, onMounted, reactive, ref, watch } from 'vue'
import type { CrmLeadEstimateEmit, CrmLeadEstimateProps } from './types'

export function useCrmLeadEstimate(
  props: CrmLeadEstimateProps,
  emit: CrmLeadEstimateEmit
) {
  const toast = useAdminToast()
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
        (await adminApiGet<NucCrmDocumentInterface[]>(
          '/api/admin/crm/documents'
        )) ?? []
      pickDefaultTemplate()
    } catch {
      documents.value = []
    }
  })

  async function submit(mode: 'generate' | 'send') {
    if (!form.source || !form.target) {
      toast.error('Choose source and target frameworks.')
      return
    }
    busy.value = mode
    try {
      const result = await adminApiSend<{
        quoteRef: string
        sent: boolean
        error?: string | null
      }>(`/api/admin/crm/leads/${props.lead.id}/estimate`, 'POST', {
        ...form,
        mode,
      })
      if (mode === 'send' && !result?.sent) {
        toast.error(result?.error || 'Estimate generated but not sent.')
      } else {
        toast.success(
          mode === 'send'
            ? `Estimate ${result?.quoteRef} sent.`
            : `Estimate ${result?.quoteRef} generated.`
        )
      }
      emit('changed')
    } catch (e) {
      toast.error(e, "Couldn't generate the estimate. Try again.")
    } finally {
      busy.value = ''
    }
  }

  async function openStored() {
    try {
      const result = await adminApiGet<{ url: string }>(
        `/api/admin/crm/leads/${props.lead.id}/estimate`
      )
      if (result?.url) window.open(result.url, '_blank', 'noopener')
    } catch (e) {
      toast.error(e, "Couldn't open the estimate.")
    }
  }

  return { busy, documents, form, templateOptions, submit, openStored }
}
