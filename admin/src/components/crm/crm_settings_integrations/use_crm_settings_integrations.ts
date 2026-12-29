import type { NucCrmIntegrationsInterface } from 'nuc_crm'
import { computed, onMounted, ref } from 'vue'

import { apiRequest, flashToast, resolveApiHandleData } from '@shared_modules'

export function useCrmSettingsIntegrations() {
  const integrations = ref<NucCrmIntegrationsInterface | null>(null)
  const error = ref('')
  const origin = ref('https://your-site')

  const curl = computed(
    () =>
      `curl -H "Authorization: Bearer $NUXT_KNOWLEDGE_API_TOKEN" \\\n  "${origin.value}/api/crm-knowledge?format=markdown"`
  )

  async function copy() {
    try {
      await navigator.clipboard.writeText(curl.value)
      flashToast('Copied.', 'success')
    } catch (e) {
      flashToast(typeof e === 'string' ? e : (e instanceof Error && e.message ? e.message : "Couldn't copy."), 'error')
    }
  }

  onMounted(async () => {
    origin.value = window.location.origin
    try {
      integrations.value = resolveApiHandleData<NucCrmIntegrationsInterface>(await apiRequest<NucCrmIntegrationsInterface>(
        '/api/admin/crm/integrations'
      ))
    } catch (e) {
      error.value =
        e instanceof Error ? e.message : 'Failed to load integrations'
    }
  })

  return { integrations, error, origin, curl, copy }
}
