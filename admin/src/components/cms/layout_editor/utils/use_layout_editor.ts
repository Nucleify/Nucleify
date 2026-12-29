import { computed, onBeforeUnmount, ref, watch } from 'vue'
import { DRAG_THRESHOLD_PX } from '../constants'
import type {
  Ctx,
  DisplayItem,
  LayoutEditorEmit,
  LayoutEditorProps,
  Section,
} from '../types'
import { addSection as addSectionUtil } from './add_section'
import { beginDrag as beginDragUtil } from './begin_drag'
import { clearDragGhost as clearDragGhostUtil } from './clear_drag_ghost'
import { collapseAll as collapseAllUtil } from './collapse_all'
import { confirmRemove as confirmRemoveUtil } from './confirm_remove'
import { copyProps as copyPropsUtil } from './copy_props'
import { duplicateAt as duplicateAtUtil } from './duplicate_at'
import { emitOrdered as emitOrderedUtil } from './emit_ordered'
import { ensureCollapsedDefaults as ensureCollapsedDefaultsUtil } from './ensure_collapsed_defaults'
import { expandAll as expandAllUtil } from './expand_all'
import { isCollapsed as isCollapsedUtil } from './is_collapsed'
import { labelFor as labelForUtil } from './label_for'
import { listRoot as listRootUtil } from './list_root'
import { move as moveUtil } from './move'
import { onPickWidget as onPickWidgetUtil } from './on_pick_widget'
import { onRowPointerDown as onRowPointerDownUtil } from './on_row_pointer_down'
import { onRowPointerMove as onRowPointerMoveUtil } from './on_row_pointer_move'
import { onRowPointerUp as onRowPointerUpUtil } from './on_row_pointer_up'
import { pasteOnto as pasteOntoUtil } from './paste_onto'
import { pasteOntoFirst as pasteOntoFirstUtil } from './paste_onto_first'
import { positionGhost as positionGhostUtil } from './position_ghost'
import { propsFields as propsFieldsUtil } from './props_fields'
import { railLabel as railLabelUtil } from './rail_label'
import { removeAt as removeAtUtil } from './remove_at'
import { resolveWidget as resolveWidgetUtil } from './resolve_widget'
import { sectionActions as sectionActionsUtil } from './section_actions'
import { setProps as setPropsUtil } from './set_props'
import { setPropsRaw as setPropsRawUtil } from './set_props_raw'
import { setTab as setTabUtil } from './set_tab'
import { suppressNextClick as suppressNextClickUtil } from './suppress_next_click'
import { tabFor as tabForUtil } from './tab_for'
import { teardownDrag as teardownDragUtil } from './teardown_drag'
import { toggleCollapsed as toggleCollapsedUtil } from './toggle_collapsed'
import { toggleVisibility as toggleVisibilityUtil } from './toggle_visibility'
import { updateDropSlotFromPoint as updateDropSlotFromPointUtil } from './update_drop_slot_from_point'

export function useLayoutEditor(
  props: LayoutEditorProps,
  emit: LayoutEditorEmit
) {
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

  const sections = computed(() =>
    [...(props.modelValue ?? [])].sort((a, b) => a.order - b.order)
  )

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

  const ctx: Ctx = {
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
    get dragGhostEl() {
      return dragGhostEl
    },
    set dragGhostEl(value) {
      dragGhostEl = value
    },
    get dragPointerId() {
      return dragPointerId
    },
    set dragPointerId(value) {
      dragPointerId = value
    },
    get dragOffsetX() {
      return dragOffsetX
    },
    set dragOffsetX(value) {
      dragOffsetX = value
    },
    get dragOffsetY() {
      return dragOffsetY
    },
    set dragOffsetY(value) {
      dragOffsetY = value
    },
    get dragMoved() {
      return dragMoved
    },
    set dragMoved(value) {
      dragMoved = value
    },
    get dragArmed() {
      return dragArmed
    },
    set dragArmed(value) {
      dragArmed = value
    },
    get pendingIndex() {
      return pendingIndex
    },
    set pendingIndex(value) {
      pendingIndex = value
    },
    get pendingRow() {
      return pendingRow
    },
    set pendingRow(value) {
      pendingRow = value
    },
    get startX() {
      return startX
    },
    set startX(value) {
      startX = value
    },
    get startY() {
      return startY
    },
    set startY(value) {
      startY = value
    },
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

  function beginDrag(
    index: number,
    row: HTMLElement,
    clientX: number,
    clientY: number
  ) {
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

  return {
    listEl,
    dragIndex,
    dragHeight,
    collapsed,
    tabs,
    pickerOpen,
    clipboard,
    removeIndex,
    sections,
    displayItems,
    isCollapsed,
    resolveWidget,
    railLabel,
    propsFields,
    tabFor,
    setTab,
    toggleCollapsed,
    collapseAll,
    expandAll,
    confirmRemove,
    setProps,
    setPropsRaw,
    move,
    pasteOntoFirst,
    sectionActions,
    onPickWidget,
    onRowPointerDown,
  }
}
