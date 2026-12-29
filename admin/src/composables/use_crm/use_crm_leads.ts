import type { NucCrmLeadInterface } from 'nuc_crm'
import { ref } from 'vue'
import { apiRequest, resolveApiHandleData } from '@shared_modules'

export function useCrmLeads() {
  const leads = useState<NucCrmLeadInterface[]>('crm-leads', () => [])
  const loaded = useState('crm-leads-loaded', () => false)
  const loading = ref(false)
  const error = ref('')

  async function load() {
    loading.value = true
    error.value = ''
    try {
      leads.value =
        (resolveApiHandleData<NucCrmLeadInterface[]>(await apiRequest<NucCrmLeadInterface[]>('/api/admin/crm/leads'))) ?? []
      loaded.value = true
    } catch (e) {
      error.value = e instanceof Error ? e.message : 'Failed to load leads'
    } finally {
      loading.value = false
    }
  }

  async function ensure() {
    if (!loaded.value) await load()
  }

  function upsert(lead: NucCrmLeadInterface) {
    const index = leads.value.findIndex((row) => row.id === lead.id)
    if (index === -1) leads.value = [lead, ...leads.value]
    else leads.value = leads.value.map((row, i) => (i === index ? lead : row))
  }

  function remove(id: string) {
    leads.value = leads.value.filter((row) => row.id !== id)
  }

  return { leads, loading, error, load, ensure, upsert, remove }
}
