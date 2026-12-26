<template>
  <FieldShell :label="label" :description="description" :error="error">
    <div class="admin-layout-editor">
      <div
        class="admin-layout-editor-toolbar"
        :class="{ 'has-clipboard': Boolean(clipboard) }"
      >
        <div class="admin-layout-editor-toolbar-secondary">
          <nui-button
            type="button"
            variant="outlined"
            icon="mdi:unfold-less-horizontal"
            label="Collapse all"
            fluid
            @click="collapseAll"
          />
          <nui-button
            type="button"
            variant="outlined"
            icon="mdi:unfold-more-horizontal"
            label="Expand all"
            fluid
            @click="expandAll"
          />
        </div>
        <div class="admin-layout-editor-toolbar-primary">
          <nui-button
            v-if="clipboard"
            type="button"
            variant="outlined"
            icon="mdi:content-paste"
            label="Paste props"
            fluid
            @click="pasteOntoFirst"
          />
          <nui-button
            type="button"
            variant="filled"
            icon="mdi:plus"
            label="Add section"
            fluid
            @click="pickerOpen = true"
          />
        </div>
      </div>

      <TransitionGroup
        ref="listEl"
        name="admin-layout-editor-shift"
        tag="div"
        class="admin-layout-editor-list"
        :class="{ 'is-dragging': dragIndex !== null }"
      >
          <div
            v-for="item in displayItems"
            :key="item.key"
            :class="
              item.kind === 'placeholder'
                ? 'admin-layout-editor-placeholder'
                : [
                    'admin-layout-editor-row',
                    {
                      'is-collapsed': isCollapsed(item.section.id),
                      'is-draggable': item.kind === 'section',
                    },
                  ]
            "
            :style="
              item.kind === 'placeholder'
                ? { minHeight: `${dragHeight}px` }
                : undefined
            "
            :data-source-index="
              item.kind === 'section' ? item.sourceIndex : undefined
            "
            :title="item.kind === 'section' ? 'Drag to reorder' : undefined"
            @pointerdown="
              item.kind === 'section'
                ? onRowPointerDown(item.sourceIndex, $event)
                : undefined
            "
          >
            <template v-if="item.kind === 'section'">
              <div class="admin-layout-editor-handle">
                <button
                  type="button"
                  class="admin-layout-editor-move"
                  aria-label="Move up"
                  :disabled="item.sourceIndex === 0"
                  @click.stop="move(item.sourceIndex, -1)"
                  @pointerdown.stop
                >
                  ↑
                </button>
                <button
                  type="button"
                  class="admin-layout-editor-move"
                  aria-label="Move down"
                  :disabled="item.sourceIndex >= sections.length - 1"
                  @click.stop="move(item.sourceIndex, 1)"
                  @pointerdown.stop
                >
                  ↓
                </button>
              </div>
              <div class="admin-layout-editor-body">
                <div class="admin-layout-editor-meta">
                  <div class="admin-layout-editor-meta-main">
                    <button
                      type="button"
                      class="admin-filter-chip admin-layout-editor-toggle"
                      :aria-expanded="
                        isCollapsed(item.section.id) ? 'false' : 'true'
                      "
                      @click="toggleCollapsed(item.section.id)"
                    >
                      <span
                        class="admin-layout-editor-toggle-icon"
                        aria-hidden="true"
                      >
                        {{ isCollapsed(item.section.id) ? '›' : '⌄' }}
                      </span>
                      <span class="admin-layout-editor-toggle-label">
                        {{ railLabel(item.section) }}
                      </span>
                      <span class="admin-layout-editor-type">
                        {{ item.section.type }}
                      </span>
                    </button>
                    <span
                      v-if="!resolveWidget(item.section.type)"
                      class="admin-badge admin-badge--warn"
                    >
                      Unknown type
                    </span>
                    <span
                      v-if="item.section.props?.showSection === false"
                      class="admin-badge admin-badge--info"
                    >
                      Hidden
                    </span>
                  </div>
                  <div
                    class="admin-layout-editor-actions"
                    @pointerdown.stop
                  >
                    <AdminRowActions
                      :actions="sectionActions(item.section, item.sourceIndex)"
                    />
                  </div>
                </div>

                <div
                  v-if="!isCollapsed(item.section.id)"
                  class="admin-layout-editor-body-fields"
                  @pointerdown.stop
                >
                  <div class="admin-layout-editor-tabs">
                    <button
                      type="button"
                      class="admin-layout-editor-tab"
                      :class="{
                        'is-active': tabFor(item.section.id) === 'content',
                      }"
                      @click="setTab(item.section.id, 'content')"
                    >
                      Content
                    </button>
                    <button
                      type="button"
                      class="admin-layout-editor-tab"
                      :class="{
                        'is-active': tabFor(item.section.id) === 'advanced',
                      }"
                      @click="setTab(item.section.id, 'advanced')"
                    >
                      Advanced
                    </button>
                  </div>

                  <SchemaFormRenderer
                    v-if="
                      tabFor(item.section.id) === 'content' &&
                      propsFields(item.section.type).length
                    "
                    :fields="propsFields(item.section.type)"
                    :model-value="item.section.props"
                    position="all"
                    @update:model-value="setProps(item.sourceIndex, $event)"
                  />
                  <FieldJson
                    v-else-if="tabFor(item.section.id) === 'advanced'"
                    :model-value="item.section.props"
                    label="Props JSON"
                    :rows="8"
                    @update:model-value="setPropsRaw(item.sourceIndex, $event)"
                  />
                  <FieldJson
                    v-else
                    :model-value="item.section.props"
                    label="Props"
                    :rows="5"
                    @update:model-value="setPropsRaw(item.sourceIndex, $event)"
                  />
                </div>
              </div>
            </template>
          </div>
      </TransitionGroup>

      <AdminConfirmDialog
        :open="removeIndex !== null"
        title="Remove section?"
        message="This section will be removed from the layout."
        confirm-label="Remove"
        @confirm="confirmRemove"
        @cancel="removeIndex = null"
      />

      <nui-dialog
        v-if="pickerOpen"
        visible
        header="Add section"
        width="42rem"
        dismissable-mask
        @hide="pickerOpen = false"
      >
        <WidgetPicker
          :allowed-types="allowedTypes"
          @pick="onPickWidget"
        />
        <div slot="footer" class="admin-actions">
          <nui-button
            type="button"
            variant="outlined"
            label="Cancel"
            @click="pickerOpen = false"
          />
        </div>
      </nui-dialog>
    </div>
  </FieldShell>
</template>

<script setup lang="ts">
import { listRoot as listRootUtil, isCollapsed as isCollapsedUtil, ensureCollapsedDefaults as ensureCollapsedDefaultsUtil, resolveWidget as resolveWidgetUtil, labelFor as labelForUtil, railLabel as railLabelUtil, propsFields as propsFieldsUtil, tabFor as tabForUtil, setTab as setTabUtil, toggleCollapsed as toggleCollapsedUtil, collapseAll as collapseAllUtil, expandAll as expandAllUtil, emitOrdered as emitOrderedUtil, removeAt as removeAtUtil, confirmRemove as confirmRemoveUtil, setProps as setPropsUtil, setPropsRaw as setPropsRawUtil, duplicateAt as duplicateAtUtil, move as moveUtil, toggleVisibility as toggleVisibilityUtil, copyProps as copyPropsUtil, pasteOnto as pasteOntoUtil, pasteOntoFirst as pasteOntoFirstUtil, sectionActions as sectionActionsUtil, addSection as addSectionUtil, onPickWidget as onPickWidgetUtil, clearDragGhost as clearDragGhostUtil, positionGhost as positionGhostUtil, updateDropSlotFromPoint as updateDropSlotFromPointUtil, suppressNextClick as suppressNextClickUtil, beginDrag as beginDragUtil, onRowPointerDown as onRowPointerDownUtil, onRowPointerMove as onRowPointerMoveUtil, onRowPointerUp as onRowPointerUpUtil, teardownDrag as teardownDragUtil } from './utils'
import { defaultPropsForType, getPostBlock, getWidget } from '@shared_modules'

import { fieldsFromPropsSchema } from '../../../utils/widget_props_fields'

import type { AdminAction } from '../../../types/actions'

export type Section = {
  id: string
  type: string
  order: number
  props: Record<string, unknown>
}

const props = withDefaults(
  defineProps<{
    label?: string
    description?: string
    error?: string
    modelValue?: Section[]
    allowedTypes?: string[]
  }>(),
  {
    label: '',
    description: '',
    error: '',
    modelValue: () => [],
    allowedTypes: () => [],
  }
)

const emit = defineEmits<{
  'update:modelValue': [value: Section[]]
}>()

const listEl = ref<{ $el?: HTMLElement } | HTMLElement | null>(null)

const dragIndex = ref<number | null>(null)

const dropSlot = ref<number | null>(null)

const dragHeight = ref(48)

const collapsed = ref<Record<string, boolean>>({})

const tabs = ref<Record<string, 'content' | 'advanced'>>({})

const pickerOpen = ref(false)

const clipboard = ref<Record<string, unknown> | null>(null)

const removeIndex = ref<number | null>(null)

let dragGhostEl: HTMLElement | null = null

let dragPointerId: number | null = null

let dragOffsetX = 0

let dragOffsetY = 0

let dragMoved = false

let dragArmed = false

let pendingIndex: number | null = null

let pendingRow: HTMLElement | null = null

let startX = 0

let startY = 0

const DRAG_THRESHOLD_PX = 4

const sections = computed(() =>
  [...(props.modelValue ?? [])].sort((a, b) => a.order - b.order)
)

type DisplayItem =
  | { kind: 'section'; key: string; section: Section; sourceIndex: number }
  | { kind: 'placeholder'; key: string }

const displayItems = computed((): DisplayItem[] => {
  const list = sections.value
  if (dragIndex.value === null || dropSlot.value === null) {
    return list.map((section, sourceIndex) => ({
      kind: 'section',
      key: section.id,
      section,
      sourceIndex,
    }))
  }
  const from = dragIndex.value
  const remaining = list
    .map((section, sourceIndex) => ({ section, sourceIndex }))
    .filter((_, i) => i !== from)
  const slot = Math.max(0, Math.min(dropSlot.value, remaining.length))
  const items: DisplayItem[] = []
  for (let i = 0; i < remaining.length; i++) {
    if (i === slot) {
      items.push({ kind: 'placeholder', key: '__drag_placeholder__' })
    }
    const row = remaining[i]
    if (!row) continue
    items.push({
      kind: 'section',
      key: row.section.id,
      section: row.section,
      sourceIndex: row.sourceIndex,
    })
  }
  if (slot >= remaining.length) {
    items.push({ kind: 'placeholder', key: '__drag_placeholder__' })
  }
  return items
})

const ctx: Record<string, any> = {
  props,
  emit,
  listEl,
  dragIndex,
  dropSlot,
  dragHeight,
  collapsed,
  tabs,
  pickerOpen,
  clipboard,
  removeIndex,
  get dragGhostEl() { return dragGhostEl },
  set dragGhostEl(value) { dragGhostEl = value },
  get dragPointerId() { return dragPointerId },
  set dragPointerId(value) { dragPointerId = value },
  get dragOffsetX() { return dragOffsetX },
  set dragOffsetX(value) { dragOffsetX = value },
  get dragOffsetY() { return dragOffsetY },
  set dragOffsetY(value) { dragOffsetY = value },
  get dragMoved() { return dragMoved },
  set dragMoved(value) { dragMoved = value },
  get dragArmed() { return dragArmed },
  set dragArmed(value) { dragArmed = value },
  get pendingIndex() { return pendingIndex },
  set pendingIndex(value) { pendingIndex = value },
  get pendingRow() { return pendingRow },
  set pendingRow(value) { pendingRow = value },
  get startX() { return startX },
  set startX(value) { startX = value },
  get startY() { return startY },
  set startY(value) { startY = value },
  DRAG_THRESHOLD_PX,
  sections,
  displayItems,
  listRoot,
  isCollapsed,
  ensureCollapsedDefaults,
  resolveWidget,
  labelFor,
  railLabel,
  propsFields,
  tabFor,
  setTab,
  toggleCollapsed,
  collapseAll,
  expandAll,
  emitOrdered,
  removeAt,
  confirmRemove,
  setProps,
  setPropsRaw,
  duplicateAt,
  move,
  toggleVisibility,
  copyProps,
  pasteOnto,
  pasteOntoFirst,
  sectionActions,
  addSection,
  onPickWidget,
  clearDragGhost,
  positionGhost,
  updateDropSlotFromPoint,
  suppressNextClick,
  beginDrag,
  onRowPointerDown,
  onRowPointerMove,
  onRowPointerUp,
  teardownDrag,
}

function listRoot() {
  return listRootUtil(ctx)
}

function isCollapsed(id: string) {
  return isCollapsedUtil(ctx, id)
}

function ensureCollapsedDefaults(list: Section[]) {
  return ensureCollapsedDefaultsUtil(ctx, list)
}

function resolveWidget(type: string) {
  return resolveWidgetUtil(ctx, type)
}

function labelFor(type: string) {
  return labelForUtil(ctx, type)
}

function railLabel(section: Section) {
  return railLabelUtil(ctx, section)
}

function propsFields(type: string) {
  return propsFieldsUtil(ctx, type)
}

function tabFor(id: string) {
  return tabForUtil(ctx, id)
}

function setTab(id: string, tab: 'content' | 'advanced') {
  return setTabUtil(ctx, id, tab)
}

function toggleCollapsed(id: string) {
  return toggleCollapsedUtil(ctx, id)
}

function collapseAll() {
  return collapseAllUtil(ctx)
}

function expandAll() {
  return expandAllUtil(ctx)
}

function emitOrdered(next: Section[]) {
  return emitOrderedUtil(ctx, next)
}

function removeAt(index: number) {
  return removeAtUtil(ctx, index)
}

function confirmRemove() {
  return confirmRemoveUtil(ctx)
}

function setProps(index: number, value: Record<string, unknown>) {
  return setPropsUtil(ctx, index, value)
}

function setPropsRaw(index: number, value: unknown) {
  return setPropsRawUtil(ctx, index, value)
}

function duplicateAt(index: number) {
  return duplicateAtUtil(ctx, index)
}

function move(index: number, delta: number) {
  return moveUtil(ctx, index, delta)
}

function toggleVisibility(index: number) {
  return toggleVisibilityUtil(ctx, index)
}

function copyProps(index: number) {
  return copyPropsUtil(ctx, index)
}

function pasteOnto(index: number) {
  return pasteOntoUtil(ctx, index)
}

function pasteOntoFirst() {
  return pasteOntoFirstUtil(ctx)
}

function sectionActions(section: Section, index: number) {
  return sectionActionsUtil(ctx, section, index)
}

function addSection(type: string) {
  return addSectionUtil(ctx, type)
}

function onPickWidget(type: string) {
  return onPickWidgetUtil(ctx, type)
}

function clearDragGhost() {
  return clearDragGhostUtil(ctx)
}

function positionGhost(clientX: number, clientY: number) {
  return positionGhostUtil(ctx, clientX, clientY)
}

function updateDropSlotFromPoint(clientY: number) {
  return updateDropSlotFromPointUtil(ctx, clientY)
}

function suppressNextClick() {
  return suppressNextClickUtil(ctx)
}

function beginDrag(index: number, row: HTMLElement, clientX: number, clientY: number) {
  return beginDragUtil(ctx, index, row, clientX, clientY)
}

function onRowPointerDown(index: number, event: PointerEvent) {
  return onRowPointerDownUtil(ctx, index, event)
}

function onRowPointerMove(event: PointerEvent) {
  return onRowPointerMoveUtil(ctx, event)
}

function onRowPointerUp(event: PointerEvent) {
  return onRowPointerUpUtil(ctx, event)
}

function teardownDrag() {
  return teardownDragUtil(ctx)
}

onBeforeUnmount(() => {
  teardownDrag()
})

watch(
  sections,
  (list) => {
    ensureCollapsedDefaults(list)
  },
  { deep: true, immediate: true }
)
</script>

<style lang="scss">
@use './index';
</style>
