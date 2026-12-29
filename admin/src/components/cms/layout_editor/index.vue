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
import { LAYOUT_EDITOR_DEFAULTS } from './constants'
import type { LayoutEditorEmit, LayoutEditorProps } from './types'
import { useLayoutEditor } from './utils'

export type { Section } from './types'

const props = withDefaults(
  defineProps<LayoutEditorProps>(),
  LAYOUT_EDITOR_DEFAULTS
)

const emit = defineEmits<LayoutEditorEmit>()

const {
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
} = useLayoutEditor(props, emit)
</script>

<style lang="scss" src="./_index.scss" />
