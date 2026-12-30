import {
  CRM_STAGES,
  type CrmStage,
  crmSizeValue,
  getEstimateFollowupDue,
  groupDuplicateLeads,
  type NucCrmLeadInterface,
  scoreCrmLead,
} from '@shared_modules'
import { computed, onBeforeUnmount, onMounted, ref } from 'vue'
import type { CrmKanbanBoardEmit, CrmKanbanBoardProps } from './types'

export function useCrmKanbanBoard(
  props: CrmKanbanBoardProps,
  emit: CrmKanbanBoardEmit
) {
  const now = ref(new Date())
  const dragId = ref('')
  const dropStage = ref<CrmStage | ''>('')
  let clock: ReturnType<typeof setInterval> | null = null

  onMounted(() => {
    clock = setInterval(() => {
      now.value = new Date()
    }, 60_000)
  })

  onBeforeUnmount(() => {
    if (clock) clearInterval(clock)
  })

  const columns = computed(() =>
    CRM_STAGES.map((stage) => {
      const leads = props.leads.filter((lead) => lead.stage === stage.id)
      return {
        ...stage,
        leads,
        valueUsd: leads.reduce(
          (sum, lead) => sum + crmSizeValue(lead.size),
          0
        ),
      }
    })
  )

  const duplicateIds = computed(() => {
    const ids = new Set<string>()
    for (const group of groupDuplicateLeads(props.allLeads).values()) {
      for (const lead of group) ids.add(lead.id)
    }
    return ids
  })

  const scores = computed(
    () => new Map(props.leads.map((lead) => [lead.id, scoreCrmLead(lead)]))
  )

  function score(lead: NucCrmLeadInterface) {
    return scores.value.get(lead.id) ?? scoreCrmLead(lead)
  }

  function tierClass(lead: NucCrmLeadInterface) {
    const tier = score(lead).tier
    if (tier === 'hot') return 'admin-badge--danger'
    if (tier === 'warm') return 'admin-badge--warn'
    return ''
  }

  function followupDue(lead: NucCrmLeadInterface) {
    return getEstimateFollowupDue(lead, now.value, props.sla)
  }

  function onDragStart(event: DragEvent, id: string) {
    if (!props.canMove) return
    dragId.value = id
    event.dataTransfer?.setData('text/plain', id)
    if (event.dataTransfer) event.dataTransfer.effectAllowed = 'move'
  }

  function onDragOver(stage: CrmStage) {
    if (dragId.value) dropStage.value = stage
  }

  function onDragLeave(stage: CrmStage) {
    if (dropStage.value === stage) dropStage.value = ''
  }

  function onDrop(stage: CrmStage) {
    const id = dragId.value
    dragId.value = ''
    dropStage.value = ''
    const lead = props.leads.find((row) => row.id === id)
    if (lead && lead.stage !== stage) emit('move', id, stage)
  }

  return {
    now,
    dragId,
    dropStage,
    columns,
    duplicateIds,
    score,
    tierClass,
    followupDue,
    onDragStart,
    onDragOver,
    onDragLeave,
    onDrop,
  }
}
