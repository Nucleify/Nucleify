import { CRM_UNASSIGNED_OWNER, type NucCrmLeadInterface } from 'nuc_crm'
import { computed, reactive, ref, watch } from 'vue'
import type {
  CrmLeadCreateDialogEmit,
  CrmLeadCreateDialogProps,
} from './types'

import { apiRequest, flashToast, resolveApiHandleData } from '@shared_modules'

export function useCrmLeadCreateDialog(
  props: CrmLeadCreateDialogProps,
  emit: CrmLeadCreateDialogEmit
) {
  const saving = ref(false)
  const error = ref('')

  function emptyForm() {
    return {
      name: '',
      email: '',
      company: '',
      senderType: '',
      lane: 'quote',
      stage: 'new',
      owner: CRM_UNASSIGNED_OWNER,
      size: '',
      source: '',
      target: '',
      routes: '',
      budget: '',
      nextActionAt: '',
      message: '',
    }
  }

  const form = reactive(emptyForm())

  watch(
    () => props.open,
    (open) => {
      if (!open) return
      Object.assign(form, emptyForm())
      error.value = ''
    }
  )

  const ownerOptions = computed(() =>
    props.owners.map((owner) => ({ label: owner, value: owner }))
  )

  async function onSubmit() {
    if (saving.value) return
    if (!form.name.trim() || !form.email.trim()) {
      error.value = 'Name and email are required.'
      return
    }
    saving.value = true
    error.value = ''
    try {
      const lead = resolveApiHandleData<NucCrmLeadInterface>(await apiRequest<NucCrmLeadInterface>(
        '/api/admin/crm/leads',
        'POST',
        {
          ...form,
          nextActionAt: form.nextActionAt
            ? new Date(form.nextActionAt).toISOString()
            : null,
        }
      ))
      flashToast('Lead added.', 'success')
      emit('created', lead)
    } catch (e) {
      error.value = e instanceof Error ? e.message : 'Could not add lead.'
    } finally {
      saving.value = false
    }
  }

  return { saving, error, form, ownerOptions, onSubmit }
}
