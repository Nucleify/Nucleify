<template>
  <div class="crm-kanban" role="list" aria-label="Pipeline stages">
    <section
      v-for="column in columns"
      :key="column.id"
      class="crm-kanban-column"
      :class="{ 'is-drop-target': dropStage === column.id }"
      role="listitem"
      :aria-label="`${column.label}: ${column.leads.length} leads`"
      @dragover.prevent="onDragOver(column.id)"
      @dragleave="onDragLeave(column.id)"
      @drop.prevent="onDrop(column.id)"
    >
      <header class="crm-kanban-column-head">
        <span
          class="crm-kanban-dot"
          :style="{ background: CRM_STAGE_COLORS[column.id] }"
          aria-hidden="true"
        />
        <span class="crm-kanban-column-title">{{ column.label }}</span>
        <span class="admin-muted">{{ column.leads.length }}</span>
        <span v-if="column.valueUsd" class="crm-kanban-column-value">
          {{ formatCrmUsd(column.valueUsd) }}
        </span>
      </header>
      <div class="crm-kanban-cards">
        <article
          v-for="lead in column.leads"
          :key="lead.id"
          class="crm-kanban-card"
          :class="{ 'is-dragging': dragId === lead.id }"
          :draggable="canMove"
          tabindex="0"
          @dragstart="onDragStart($event, lead.id)"
          @dragend="dragId = ''"
          @click="emit('open', lead.id)"
          @keydown.enter="emit('open', lead.id)"
        >
          <div class="crm-kanban-card-top">
            <strong class="crm-kanban-card-name">{{ lead.name }}</strong>
            <span
              class="admin-badge"
              :class="tierClass(lead)"
              :title="`Score ${score(lead).score}`"
            >
              {{ score(lead).score }}
            </span>
          </div>
          <span class="admin-muted crm-kanban-card-sub">
            {{ lead.company || lead.email }}
          </span>
          <div class="crm-kanban-card-tags">
            <span class="admin-badge">{{ lead.lane }}</span>
            <span v-if="lead.size" class="admin-badge">{{ lead.size }}</span>
            <span v-if="lead.quote_ref" class="admin-badge">
              {{ lead.quote_ref }}
            </span>
            <span
              v-if="isReplyOverdue(lead, now, sla)"
              class="admin-badge admin-badge--danger"
            >
              Reply overdue
            </span>
            <span
              v-if="followupDue(lead)"
              class="admin-badge admin-badge--warn"
            >
              Follow-up {{ followupDue(lead) === 'second' ? '2' : '1' }}
            </span>
            <span
              v-if="isNextActionDue(lead, now)"
              class="admin-badge admin-badge--info"
            >
              Action due
            </span>
            <span
              v-if="duplicateIds.has(lead.id)"
              class="admin-badge admin-badge--warn"
            >
              Duplicate
            </span>
          </div>
          <div class="crm-kanban-card-foot admin-muted">
            <span>{{ formatLeadAge(lead.created_at, now) }}</span>
            <span :title="lead.owner">{{ ownerInitials(lead.owner) }}</span>
          </div>
        </article>
        <p v-if="!column.leads.length" class="crm-kanban-empty admin-muted">
          No leads
        </p>
      </div>
    </section>
  </div>
</template>

<script setup lang="ts">
import {
  CRM_STAGE_COLORS,
  formatCrmUsd,
  formatLeadAge,
  isNextActionDue,
  isReplyOverdue,
  ownerInitials,
} from '@shared_modules'
import type { CrmKanbanBoardEmit, CrmKanbanBoardProps } from './types'
import { useCrmKanbanBoard } from './use_crm_kanban_board'

const props = defineProps<CrmKanbanBoardProps>()

const emit = defineEmits<CrmKanbanBoardEmit>()

const {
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
} = useCrmKanbanBoard(props, emit)
</script>

<style lang="scss" src="./_index.scss" />
