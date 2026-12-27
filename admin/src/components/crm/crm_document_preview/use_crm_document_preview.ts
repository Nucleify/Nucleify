import { adminApiSend, downloadText, useAdminToast } from '@admin'
import { defaultLeadTemplateValues } from 'nuc_crm'
import { computed, reactive, ref, watch } from 'vue'
import type { CrmDocumentPreviewProps } from './types'

export function useCrmDocumentPreview(props: CrmDocumentPreviewProps) {
  const toast = useAdminToast()
  const leadId = ref('')
  const values = reactive<Record<string, string>>({})
  const html = ref('')
  const loading = ref(false)
  let timer: ReturnType<typeof setTimeout> | null = null

  const leadOptions = computed(() => [
    { label: 'Sample values', value: '' },
    ...props.leads.slice(0, 200).map((lead) => ({
      label: `${lead.name} · ${lead.email}`,
      value: lead.id,
    })),
  ])

  function sampleValues(): Record<string, string> {
    return {
      ...defaultLeadTemplateValues({
        name: 'Alex Example',
        email: 'alex@example.com',
        company: 'Example Inc.',
        quote_ref: 'NQ-2026-0001',
        size: 'M',
        answers: { source: 'React', target: 'Vue' },
      }),
      price: '$8-14k',
      duration: 'about 1-2 weeks',
      currency: 'USD',
      message: 'Sample message from the contact form.',
      role: 'CTO',
    }
  }

  function fillValues() {
    for (const key of Object.keys(values)) delete values[key]
    const lead = props.leads.find((row) => row.id === leadId.value)
    Object.assign(
      values,
      lead ? defaultLeadTemplateValues(lead) : sampleValues()
    )
  }

  async function render() {
    if (!props.document) return
    loading.value = !html.value
    try {
      const result = await adminApiSend<{
        kind: 'html' | 'pdf'
        html?: string
        url?: string
      }>(`/api/admin/crm/documents/${props.document.id}/preview`, 'POST', {
        values: { ...values },
      })
      html.value = result?.html ?? ''
    } catch (e) {
      toast.error(e, "Couldn't render the preview.")
    } finally {
      loading.value = false
    }
  }

  watch(
    () => props.document?.id,
    (id) => {
      html.value = ''
      leadId.value = ''
      if (!id) return
      fillValues()
      void render()
    },
    { immediate: true }
  )

  watch(leadId, () => {
    fillValues()
    void render()
  })

  watch(
    values,
    () => {
      if (timer) clearTimeout(timer)
      timer = setTimeout(() => void render(), 400)
    },
    { deep: true }
  )

  function download() {
    if (!props.document) return
    downloadText(html.value, props.document.file_name, 'text/html')
  }

  return { leadId, values, html, loading, leadOptions, download }
}
