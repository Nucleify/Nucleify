import { formatCrmDate } from '@admin'
import {
  CRM_ACTIVITY_LABELS,
  crmStageLabel,
  getDuplicatePeers,
  type NucCrmLeadDetailInterface,
  type NucCrmLeadInterface,
  scoreCrmLead,
} from 'nuc_crm'
import { computed, reactive, ref, watch } from 'vue'
import type { CrmLeadDrawerEmit, CrmLeadDrawerProps } from './types'

import { apiRequest, flashToast, resolveApiHandleData } from '@shared_modules'

export function useCrmLeadDrawer(
  props: CrmLeadDrawerProps,
  emit: CrmLeadDrawerEmit
) {
  const detail = ref<NucCrmLeadDetailInterface | null>(null)
  const loading = ref(false)
  const saving = ref(false)
  const error = ref('')
  const mergeId = ref('')
  const removeMode = ref<'' | 'delete' | 'anonymise'>('')
  const pipeline = reactive({
    stage: 'new',
    lostReason: 'no_reply',
    owner: '',
    nextActionAt: '',
    size: '',
  })
  const note = reactive({ kind: 'note', method: 'call', text: '' })

  const lead = computed(() => detail.value?.lead ?? null)
  const score = computed(() =>
    lead.value
      ? scoreCrmLead(lead.value)
      : { score: 0, tier: 'cold' as const, tags: [] }
  )
  const duplicates = computed(() =>
    lead.value ? getDuplicatePeers(lead.value, props.allLeads) : []
  )

  const ownerOptions = computed(() => {
    const owners = new Set(props.owners)
    if (lead.value?.owner) owners.add(lead.value.owner)
    return [...owners].map((owner) => ({ label: owner, value: owner }))
  })

  function toLocalInput(value: string | null) {
    if (!value) return ''
    const date = new Date(value)
    const offset = date.getTimezoneOffset() * 60_000
    return new Date(date.getTime() - offset).toISOString().slice(0, 16)
  }

  function syncPipeline() {
    if (!lead.value) return
    pipeline.stage = lead.value.stage
    pipeline.lostReason = lead.value.lost_reason ?? 'no_reply'
    pipeline.owner = lead.value.owner
    pipeline.nextActionAt = toLocalInput(lead.value.next_action_at)
    pipeline.size = lead.value.size ?? ''
  }

  const pipelineDirty = computed(() => {
    const current = lead.value
    if (!current) return false
    return (
      pipeline.stage !== current.stage ||
      (pipeline.stage === 'lost' &&
        pipeline.lostReason !== current.lost_reason) ||
      pipeline.owner !== current.owner ||
      pipeline.nextActionAt !== toLocalInput(current.next_action_at) ||
      pipeline.size !== (current.size ?? '')
    )
  })

  const timeline = computed(() => {
    const activities = (detail.value?.activities ?? []).map((activity) => {
      const payload = activity.payload ?? {}
      let text = typeof payload.text === 'string' ? payload.text : ''
      if (activity.type === 'stage_changed') {
        text = `${crmStageLabel(String(payload.from ?? ''))} → ${crmStageLabel(String(payload.to ?? ''))}`
        if (payload.lost_reason) text += ` (${String(payload.lost_reason)})`
      } else if (activity.type === 'assignment_updated') {
        text = `${String(payload.owner ?? '')}${payload.next_action_at ? ` · next action ${formatCrmDate(String(payload.next_action_at))}` : ''}`
      } else if (activity.type === 'contact_logged') {
        text = `${String(payload.method ?? '')}: ${text}`
      } else if (payload.error) {
        text = String(payload.error)
      }
      return {
        id: activity.id,
        at: activity.created_at,
        author: activity.author,
        title: CRM_ACTIVITY_LABELS[activity.type] ?? activity.type,
        text,
      }
    })
    const messages = (detail.value?.messages ?? []).map((message) => ({
      id: `m-${message.id}`,
      at: message.created_at,
      author: message.to_email,
      title: `${message.kind === 'estimate_email' ? 'Estimate' : 'Reply'} · ${message.status}`,
      text: message.error
        ? `${message.subject} — ${message.error}`
        : message.subject,
    }))
    return [...activities, ...messages].sort((a, b) =>
      b.at.localeCompare(a.at)
    )
  })

  async function reload() {
    if (!props.leadId) return
    loading.value = true
    error.value = ''
    try {
      detail.value = resolveApiHandleData<NucCrmLeadDetailInterface>(await apiRequest<NucCrmLeadDetailInterface>(
        `/api/admin/crm/leads/${props.leadId}`
      ))
      syncPipeline()
      if (detail.value?.lead) emit('updated', detail.value.lead)
    } catch (e) {
      error.value = e instanceof Error ? e.message : 'Could not load lead.'
    } finally {
      loading.value = false
    }
  }

  watch(
    () => props.leadId,
    (id) => {
      detail.value = null
      note.text = ''
      if (id) void reload()
    },
    { immediate: true }
  )

  async function savePipeline() {
    const current = lead.value
    if (!current) return
    const payload: Record<string, unknown> = {}
    if (
      pipeline.stage !== current.stage ||
      (pipeline.stage === 'lost' &&
        pipeline.lostReason !== current.lost_reason)
    ) {
      payload.stage = pipeline.stage
      payload.lostReason =
        pipeline.stage === 'lost' ? pipeline.lostReason : null
    }
    if (
      pipeline.owner !== current.owner ||
      pipeline.nextActionAt !== toLocalInput(current.next_action_at)
    ) {
      payload.owner = pipeline.owner
      payload.nextActionAt = pipeline.nextActionAt
        ? new Date(pipeline.nextActionAt).toISOString()
        : null
    }
    if (pipeline.size !== (current.size ?? '')) payload.size = pipeline.size
    saving.value = true
    try {
      const updated = resolveApiHandleData<NucCrmLeadInterface>(await apiRequest<NucCrmLeadInterface>(
        `/api/admin/crm/leads/${current.id}`,
        'PATCH',
        payload
      ))
      flashToast('Lead updated.', 'success')
      if (updated) emit('updated', updated)
      await reload()
    } catch (e) {
      flashToast(typeof e === 'string' ? e : (e instanceof Error && e.message ? e.message : "Couldn't update the lead. Try again."), 'error')
    } finally {
      saving.value = false
    }
  }

  async function addNote() {
    if (!lead.value || !note.text.trim()) return
    try {
      resolveApiHandleData(await apiRequest(
        `/api/admin/crm/leads/${lead.value.id}/notes`,
        'POST',
        {
          kind: note.kind,
          method: note.method,
          text: note.text,
        }
      ))
      note.text = ''
      await reload()
    } catch (e) {
      flashToast(typeof e === 'string' ? e : (e instanceof Error && e.message ? e.message : "Couldn't save the note. Try again."), 'error')
    }
  }

  async function merge() {
    const duplicateId = mergeId.value
    mergeId.value = ''
    if (!lead.value || !duplicateId) return
    try {
      resolveApiHandleData(await apiRequest(
        `/api/admin/crm/leads/${lead.value.id}/merge`,
        'POST',
        {
          duplicateId,
        }
      ))
      flashToast('Duplicate merged.', 'success')
      emit('removed', duplicateId)
      await reload()
    } catch (e) {
      flashToast(typeof e === 'string' ? e : (e instanceof Error && e.message ? e.message : "Couldn't merge the leads. Try again."), 'error')
    }
  }

  async function removeLead() {
    const mode = removeMode.value
    removeMode.value = ''
    if (!lead.value || !mode) return
    const id = lead.value.id
    try {
      resolveApiHandleData(await apiRequest(
        `/api/admin/crm/leads/${id}${mode === 'anonymise' ? '?mode=anonymise' : ''}`,
        'DELETE'
      ))
      if (mode === 'delete') {
        flashToast('Lead deleted.', 'success')
        emit('removed', id)
        emit('close')
      } else {
        flashToast('Lead anonymised.', 'success')
        await reload()
      }
    } catch (e) {
      flashToast(typeof e === 'string' ? e : (e instanceof Error && e.message ? e.message : "Couldn't update the lead. Try again."), 'error')
    }
  }

  return {
    detail,
    loading,
    saving,
    error,
    mergeId,
    removeMode,
    pipeline,
    note,
    lead,
    score,
    duplicates,
    ownerOptions,
    pipelineDirty,
    timeline,
    reload,
    savePipeline,
    addNote,
    merge,
    removeLead,
  }
}
