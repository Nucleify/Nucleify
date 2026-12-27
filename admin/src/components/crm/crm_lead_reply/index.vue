<template>
  <div class="crm-lead-reply">
    <template v-if="openDraft">
      <FieldSelect
        v-model="edit.category"
        label="Category"
        :options="categoryOptions"
      />
      <FieldText v-model="edit.subject" label="Subject" />
      <FieldTextarea v-model="edit.body" label="Body" :rows="12" />
      <div class="crm-lead-reply-snippets">
        <span class="admin-muted">Insert:</span>
        <button
          v-for="snippet in snippets"
          :key="snippet.id"
          type="button"
          class="admin-filter-chip"
          :disabled="!canWrite"
          @click="insertSnippet(snippet.text)"
        >
          {{ snippet.label }}
        </button>
      </div>
      <div v-if="canWrite" class="admin-actions">
        <nui-button
          type="button"
          variant="outlined"
          :label="busy === 'save' ? 'Saving…' : 'Save'"
          :disabled.prop="Boolean(busy)"
          @click="save"
        />
        <nui-button
          type="button"
          variant="outlined"
          label="Discard"
          :disabled.prop="Boolean(busy)"
          @click="discard"
        />
        <nui-button
          type="button"
          variant="outlined"
          :label="busy === 'copy' ? 'Approving…' : 'Approve & copy'"
          :disabled.prop="Boolean(busy)"
          @click="approve(false)"
        />
        <nui-button
          v-if="canSend"
          type="button"
          variant="filled"
          :label="busy === 'send' ? 'Sending…' : 'Approve & send'"
          :disabled.prop="Boolean(busy)"
          @click="approve(true)"
        />
      </div>
      <a
        class="admin-muted crm-lead-reply-mailto"
        :href="mailtoHref(lead.email, edit.subject, edit.body)"
      >
        Open in mail client
      </a>
    </template>
    <div v-else-if="canWrite" class="admin-actions">
      <FieldSelect
        v-model="locale"
        :options="localeOptions"
        class="crm-lead-reply-locale"
      />
      <nui-button
        type="button"
        variant="filled"
        :label="busy === 'create' ? 'Creating…' : 'Create reply draft'"
        :disabled.prop="Boolean(busy)"
        @click="create"
      />
    </div>
    <p v-else class="admin-muted">No open draft.</p>

    <ul v-if="closedDrafts.length" class="crm-list">
      <li v-for="draft in closedDrafts" :key="draft.id">
        <span>
          {{ draft.subject }}
          <span class="admin-muted">· {{ formatCrmDate(draft.updated_at) }}</span>
        </span>
        <span class="admin-badge" :class="statusClass(draft.status)">
          {{ CRM_DRAFT_STATUS_LABELS[draft.status] || draft.status }}
        </span>
      </li>
    </ul>
  </div>
</template>

<script setup lang="ts">
import { adminApiSend, formatCrmDate, useAdminToast } from '@admin'
import {
  CRM_DRAFT_CATEGORIES,
  CRM_DRAFT_STATUS_LABELS,
  getReplySnippets,
  leadLocale,
  mailtoHref,
  type NucCrmLeadInterface,
  type NucCrmReplyDraftInterface,
} from 'nuc_crm'

const props = defineProps<{
  lead: NucCrmLeadInterface
  drafts: NucCrmReplyDraftInterface[]
  canWrite: boolean
  canSend: boolean
  defaultLocale: 'auto' | 'en' | 'pl'
}>()

const emit = defineEmits<{ changed: [] }>()

const toast = useAdminToast()
const busy = ref<'' | 'create' | 'save' | 'copy' | 'send'>('')
const locale = ref<string>(props.defaultLocale)
const edit = reactive({ category: '', subject: '', body: '' })

const openDraft = computed(() =>
  props.drafts.find((draft) => draft.status === 'draft')
)
const closedDrafts = computed(() =>
  props.drafts.filter(
    (draft) => draft.status !== 'draft' && draft.status !== 'discarded'
  )
)

watch(
  openDraft,
  (draft) => {
    edit.category = draft?.category ?? 'general_question'
    edit.subject = draft?.subject ?? ''
    edit.body = draft?.body ?? ''
  },
  { immediate: true }
)

const snippets = computed(() =>
  getReplySnippets(openDraft.value?.language === 'pl' ? 'pl' : 'en')
)

const categoryOptions = CRM_DRAFT_CATEGORIES.map((category) => ({
  label: category.replaceAll('_', ' '),
  value: category,
}))

const localeOptions = computed(() => [
  {
    label: `Auto (${leadLocale(props.lead).toUpperCase()})`,
    value: 'auto',
  },
  { label: 'English', value: 'en' },
  { label: 'Polski', value: 'pl' },
])

function statusClass(status: string) {
  if (status === 'sent') return 'admin-badge--ok'
  if (status === 'failed') return 'admin-badge--danger'
  return 'admin-badge--info'
}

function insertSnippet(text: string) {
  const marker = /\n\n(Best regards|Pozdrawiamy),/
  edit.body = marker.test(edit.body)
    ? edit.body.replace(marker, `\n\n${text}\n\n$1,`)
    : `${edit.body.trimEnd()}\n\n${text}`
}

function draftsPath() {
  return `/api/admin/crm/leads/${props.lead.id}/drafts`
}

async function run(
  kind: typeof busy.value,
  payload: Record<string, unknown>,
  success: string
) {
  busy.value = kind
  try {
    const result = await adminApiSend<{ sent?: boolean; error?: string | null }>(
      draftsPath(),
      'POST',
      payload
    )
    if (result?.error && payload.sendEmail) toast.error(result.error)
    else toast.success(success)
    emit('changed')
    return result
  } catch (e) {
    toast.error(e, "Couldn't update the draft. Try again.")
    return null
  } finally {
    busy.value = ''
  }
}

function create() {
  void run(
    'create',
    {
      action: 'create',
      locale: locale.value === 'auto' ? undefined : locale.value,
    },
    'Draft created.'
  )
}

function save() {
  if (!openDraft.value) return
  void run(
    'save',
    { action: 'save', draftId: openDraft.value.id, ...edit },
    'Draft saved.'
  )
}

function discard() {
  if (!openDraft.value) return
  void run(
    'save',
    { action: 'discard', draftId: openDraft.value.id },
    'Draft discarded.'
  )
}

async function approve(sendEmail: boolean) {
  if (!openDraft.value) return
  if (!sendEmail && import.meta.client) {
    await navigator.clipboard
      ?.writeText(`${edit.subject}\n\n${edit.body}`)
      .catch(() => undefined)
  }
  await run(
    sendEmail ? 'send' : 'copy',
    {
      action: 'approve',
      draftId: openDraft.value.id,
      subject: edit.subject,
      body: edit.body,
      sendEmail,
    },
    sendEmail ? 'Reply sent.' : 'Approved and copied to clipboard.'
  )
}
</script>

<style lang="scss">
@use './index';
</style>
