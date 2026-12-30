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
import { formatCrmDate } from '@admin'
import { CRM_TIER_LABELS, crmStageLabel, isReplyOverdue } from '@shared_modules'
import {
  CRM_DRAWER_LOST_OPTIONS as lostOptions,
  CRM_DRAWER_SIZE_OPTIONS as sizeOptions,
  CRM_DRAWER_STAGE_OPTIONS as stageOptions,
  CRM_NOTE_KIND_OPTIONS as noteKindOptions,
  CRM_NOTE_METHOD_OPTIONS as noteMethodOptions,
} from './constants'
import type { CrmLeadDrawerEmit, CrmLeadDrawerProps } from './types'
import { useCrmLeadDrawer } from './use_crm_lead_drawer'

const props = defineProps<CrmLeadDrawerProps>()

const emit = defineEmits<CrmLeadDrawerEmit>()

const {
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
} = useCrmLeadDrawer(props, emit)
</script>

<style lang="scss" src="./_index.scss" />
