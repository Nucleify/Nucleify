<template>
  <Teleport to="body">
    <div
      v-if="leadId"
      class="admin-drawer crm-lead-drawer"
      role="dialog"
      aria-modal="true"
      :aria-label="lead?.name || 'Lead'"
      @keydown.esc="emit('close')"
    >
      <div class="admin-drawer-head">
        <div class="crm-lead-drawer-title">
          <h2>{{ lead?.name || 'Lead' }}</h2>
          <span v-if="lead" class="admin-muted">{{ lead.email }}</span>
        </div>
        <nui-button
          type="button"
          variant="outlined"
          label="Close"
          @click="emit('close')"
        />
      </div>

      <div class="admin-drawer-body">
        <AdminSkeleton v-if="loading && !lead" height="320px" />
        <p v-else-if="error" class="admin-form-error">{{ error }}</p>
        <template v-else-if="lead">
          <section class="crm-section">
            <div class="crm-lead-drawer-tags">
              <span class="admin-badge">{{ lead.lane }}</span>
              <span class="admin-badge admin-badge--info">
                {{ crmStageLabel(lead.stage) }}
              </span>
              <span class="admin-badge" :title="score.tags.join(', ')">
                {{ CRM_TIER_LABELS[score.tier] }} · {{ score.score }}
              </span>
              <span v-if="lead.quote_ref" class="admin-badge">
                {{ lead.quote_ref }}
              </span>
              <span
                v-if="isReplyOverdue(lead, new Date(), sla)"
                class="admin-badge admin-badge--danger"
              >
                Reply overdue
              </span>
            </div>
            <dl class="crm-kv">
              <dt>Email</dt>
              <dd><a :href="`mailto:${lead.email}`">{{ lead.email }}</a></dd>
              <template v-if="lead.company">
                <dt>Company</dt>
                <dd>{{ lead.company }}</dd>
              </template>
              <template v-if="lead.sender_type">
                <dt>Role</dt>
                <dd>{{ lead.sender_type }}</dd>
              </template>
              <dt>Created</dt>
              <dd>{{ formatCrmDate(lead.created_at) }}</dd>
              <template v-for="(value, key) in lead.answers" :key="`a-${key}`">
                <dt>{{ String(key).replaceAll('_', ' ') }}</dt>
                <dd>{{ value }}</dd>
              </template>
              <template v-for="(value, key) in lead.utm" :key="`u-${key}`">
                <dt>{{ key }}</dt>
                <dd>{{ value }}</dd>
              </template>
            </dl>
            <pre v-if="lead.message" class="crm-pre">{{ lead.message }}</pre>
          </section>

          <section class="crm-section">
            <h3 class="crm-section-title">Pipeline</h3>
            <div class="crm-lead-drawer-grid">
              <FieldSelect
                v-model="pipeline.stage"
                label="Stage"
                :options="stageOptions"
              />
              <FieldSelect
                v-if="pipeline.stage === 'lost'"
                v-model="pipeline.lostReason"
                label="Lost reason"
                :options="lostOptions"
              />
              <FieldSelect
                v-model="pipeline.owner"
                label="Owner"
                :options="ownerOptions"
              />
              <FieldText
                v-model="pipeline.nextActionAt"
                label="Next action"
                type="datetime-local"
              />
              <FieldSelect
                v-model="pipeline.size"
                label="Size"
                :options="sizeOptions"
              />
            </div>
            <div v-if="permissions.write" class="admin-actions">
              <nui-button
                type="button"
                variant="filled"
                :label="saving ? 'Saving…' : 'Save pipeline'"
                :disabled.prop="saving || !pipelineDirty"
                @click="savePipeline"
              />
            </div>
          </section>

          <section v-if="duplicates.length" class="crm-section">
            <h3 class="crm-section-title">Same email</h3>
            <ul class="crm-list">
              <li v-for="peer in duplicates" :key="peer.id">
                <span>
                  {{ peer.lane }} · {{ crmStageLabel(peer.stage) }}
                  <span class="admin-muted">
                    · {{ formatCrmDate(peer.created_at) }}
                  </span>
                </span>
                <nui-button
                  v-if="permissions.write"
                  type="button"
                  variant="outlined"
                  label="Merge here"
                  @click="mergeId = peer.id"
                />
              </li>
            </ul>
          </section>

          <section class="crm-section">
            <h3 class="crm-section-title">Reply</h3>
            <CrmLeadReply
              :lead="lead"
              :drafts="detail?.drafts ?? []"
              :can-write="permissions.write"
              :can-send="permissions.send"
              :default-locale="preferences.draftLocale"
              @changed="reload"
            />
          </section>

          <section class="crm-section">
            <h3 class="crm-section-title">Estimate</h3>
            <CrmLeadEstimate
              :lead="lead"
              :can-write="permissions.write"
              :can-send="permissions.send"
              @changed="reload"
            />
          </section>

          <section v-if="permissions.write" class="crm-section">
            <h3 class="crm-section-title">Add note</h3>
            <div class="crm-lead-drawer-grid">
              <FieldSelect
                v-model="note.kind"
                label="Type"
                :options="noteKindOptions"
              />
              <FieldSelect
                v-if="note.kind === 'contact'"
                v-model="note.method"
                label="Channel"
                :options="noteMethodOptions"
              />
            </div>
            <FieldTextarea v-model="note.text" :rows="3" />
            <div class="admin-actions">
              <nui-button
                type="button"
                variant="outlined"
                label="Add to timeline"
                :disabled.prop="!note.text.trim()"
                @click="addNote"
              />
            </div>
          </section>

          <section class="crm-section">
            <h3 class="crm-section-title">Timeline</h3>
            <p v-if="!timeline.length" class="admin-muted">No activity yet.</p>
            <ul v-else class="crm-lead-drawer-timeline">
              <li v-for="item in timeline" :key="item.id">
                <div class="crm-lead-drawer-timeline-head">
                  <strong>{{ item.title }}</strong>
                  <span class="admin-muted">
                    {{ item.author }} · {{ formatCrmDate(item.at) }}
                  </span>
                </div>
                <p v-if="item.text" class="crm-lead-drawer-timeline-text">
                  {{ item.text }}
                </p>
              </li>
            </ul>
          </section>

          <section v-if="permissions.write" class="crm-section">
            <h3 class="crm-section-title">Data</h3>
            <div class="admin-actions">
              <nui-button
                type="button"
                variant="outlined"
                label="Anonymise"
                @click="removeMode = 'anonymise'"
              />
              <nui-button
                type="button"
                variant="outlined"
                label="Delete lead"
                @click="removeMode = 'delete'"
              />
            </div>
          </section>
        </template>
      </div>
    </div>

    <AdminConfirmDialog
      :open="Boolean(mergeId)"
      title="Merge duplicate"
      message="Move the other lead's timeline, drafts and messages into this lead, then delete it?"
      confirm-label="Merge"
      @confirm="merge"
      @cancel="mergeId = ''"
    />
    <AdminConfirmDialog
      :open="Boolean(removeMode)"
      :title="removeMode === 'delete' ? 'Delete lead' : 'Anonymise lead'"
      :message="
        removeMode === 'delete'
          ? 'Delete this lead with its timeline and stored estimates?'
          : 'Remove personal data but keep the lead in pipeline stats?'
      "
      :confirm-label="removeMode === 'delete' ? 'Delete' : 'Anonymise'"
      @confirm="removeLead"
      @cancel="removeMode = ''"
    />
  </Teleport>
</template>

<script setup lang="ts">
import { adminApiGet, adminApiSend, formatCrmDate, useAdminToast } from '@admin'
import {
  CRM_ACTIVITY_LABELS,
  CRM_LOST_REASONS,
  CRM_SIZES,
  CRM_STAGES,
  CRM_TIER_LABELS,
  crmStageLabel,
  getDuplicatePeers,
  isReplyOverdue,
  type NucCrmLeadDetailInterface,
  type NucCrmLeadInterface,
  type NucCrmPermissionsInterface,
  type NucCrmPreferencesInterface,
  type NucCrmSlaSettingsInterface,
  scoreCrmLead,
} from 'nuc_crm'

const props = defineProps<{
  leadId: string
  allLeads: NucCrmLeadInterface[]
  owners: string[]
  permissions: NucCrmPermissionsInterface
  sla: NucCrmSlaSettingsInterface
  preferences: NucCrmPreferencesInterface
}>()

const emit = defineEmits<{
  close: []
  updated: [lead: NucCrmLeadInterface]
  removed: [id: string]
}>()

const toast = useAdminToast()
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

const stageOptions = CRM_STAGES.map((s) => ({ label: s.label, value: s.id }))
const lostOptions = CRM_LOST_REASONS.map((r) => ({
  label: r.label,
  value: r.value,
}))
const sizeOptions = [
  { label: 'Not sized', value: '' },
  ...CRM_SIZES.map((size) => ({ label: size, value: size })),
]
const ownerOptions = computed(() => {
  const owners = new Set(props.owners)
  if (lead.value?.owner) owners.add(lead.value.owner)
  return [...owners].map((owner) => ({ label: owner, value: owner }))
})
const noteKindOptions = [
  { label: 'Internal note', value: 'note' },
  { label: 'Logged contact', value: 'contact' },
]
const noteMethodOptions = [
  { label: 'Call', value: 'call' },
  { label: 'Email', value: 'email' },
  { label: 'Meeting', value: 'meeting' },
]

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
    text: message.error ? `${message.subject} — ${message.error}` : message.subject,
  }))
  return [...activities, ...messages].sort((a, b) => b.at.localeCompare(a.at))
})

async function reload() {
  if (!props.leadId) return
  loading.value = true
  error.value = ''
  try {
    detail.value = await adminApiGet<NucCrmLeadDetailInterface>(
      `/api/admin/crm/leads/${props.leadId}`
    )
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
    (pipeline.stage === 'lost' && pipeline.lostReason !== current.lost_reason)
  ) {
    payload.stage = pipeline.stage
    payload.lostReason = pipeline.stage === 'lost' ? pipeline.lostReason : null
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
    const updated = await adminApiSend<NucCrmLeadInterface>(
      `/api/admin/crm/leads/${current.id}`,
      'PATCH',
      payload
    )
    toast.success('Lead updated.')
    if (updated) emit('updated', updated)
    await reload()
  } catch (e) {
    toast.error(e, "Couldn't update the lead. Try again.")
  } finally {
    saving.value = false
  }
}

async function addNote() {
  if (!lead.value || !note.text.trim()) return
  try {
    await adminApiSend(`/api/admin/crm/leads/${lead.value.id}/notes`, 'POST', {
      kind: note.kind,
      method: note.method,
      text: note.text,
    })
    note.text = ''
    await reload()
  } catch (e) {
    toast.error(e, "Couldn't save the note. Try again.")
  }
}

async function merge() {
  const duplicateId = mergeId.value
  mergeId.value = ''
  if (!lead.value || !duplicateId) return
  try {
    await adminApiSend(`/api/admin/crm/leads/${lead.value.id}/merge`, 'POST', {
      duplicateId,
    })
    toast.success('Duplicate merged.')
    emit('removed', duplicateId)
    await reload()
  } catch (e) {
    toast.error(e, "Couldn't merge the leads. Try again.")
  }
}

async function removeLead() {
  const mode = removeMode.value
  removeMode.value = ''
  if (!lead.value || !mode) return
  const id = lead.value.id
  try {
    await adminApiSend(
      `/api/admin/crm/leads/${id}${mode === 'anonymise' ? '?mode=anonymise' : ''}`,
      'DELETE'
    )
    if (mode === 'delete') {
      toast.success('Lead deleted.')
      emit('removed', id)
      emit('close')
    } else {
      toast.success('Lead anonymised.')
      await reload()
    }
  } catch (e) {
    toast.error(e, "Couldn't update the lead. Try again.")
  }
}
</script>

<style lang="scss">
@use './index';
</style>
