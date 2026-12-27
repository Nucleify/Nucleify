import { adminApiGet, useAdminToast } from '@admin'
import type { NucCrmIntegrationsInterface } from 'nuc_crm'
import { computed, onMounted, ref } from 'vue'

export function useCrmSettingsIntegrations() {
  const toast = useAdminToast()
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
      toast.success('Copied.')
    } catch (e) {
      toast.error(e, "Couldn't copy.")
    }
  }

  onMounted(async () => {
    origin.value = window.location.origin
    try {
      integrations.value = await adminApiGet<NucCrmIntegrationsInterface>(
        '/api/admin/crm/integrations'
      )
    } catch (e) {
      error.value =
        e instanceof Error ? e.message : 'Failed to load integrations'
    }
  })

  return { integrations, error, origin, curl, copy }
}
