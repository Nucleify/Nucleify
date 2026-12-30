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
import { formatCrmDate } from '@admin'
import { CRM_DRAFT_STATUS_LABELS, mailtoHref } from '@shared_modules'
import { CRM_DRAFT_CATEGORY_OPTIONS as categoryOptions } from './constants'
import type { CrmLeadReplyEmit, CrmLeadReplyProps } from './types'
import { useCrmLeadReply } from './use_crm_lead_reply'

const props = defineProps<CrmLeadReplyProps>()

const emit = defineEmits<CrmLeadReplyEmit>()

const {
  busy,
  locale,
  edit,
  openDraft,
  closedDrafts,
  snippets,
  localeOptions,
  statusClass,
  insertSnippet,
  create,
  save,
  discard,
  approve,
} = useCrmLeadReply(props, emit)
</script>

<style lang="scss" src="./_index.scss" />
