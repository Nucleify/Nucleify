<template>
  <div>
    <AdminPageHeader
      title="Menus"
      description="Primary navigation menus for header / footer."
      :primary="primary"
      :more="more"
    />

    <p v-if="error" class="admin-form-error">{{ error }}</p>

    <CollectionList
      :loading="loading"
      :columns="columns"
      :rows="rows"
      :row-actions-for="rowActions"
      searchable
      storage-key="menus"
      empty-label="No menus yet."
    />

    <nui-dialog
      v-if="dialogOpen"
      visible
      :header="dialogTitle"
      width="42rem"
      dismissable-mask
      @hide="closeDialog"
    >
      <div class="admin-menu-editor">
        <div class="admin-menu-meta">
          <FieldText
            :model-value="slug"
            label="Menu slug"
            placeholder="primary"
            :disabled="Boolean(editingSlug)"
            @update:model-value="slug = $event"
          />
          <FieldText
            :model-value="label"
            label="Label"
            placeholder="Primary"
            @update:model-value="label = $event"
          />
          <FieldText
            :model-value="locale"
            label="Locale"
            placeholder="en"
            @update:model-value="locale = $event"
          />
        </div>

        <div class="admin-menu-editor-items-head">
          <h3 class="admin-menu-editor-items-title">Items</h3>
          <nui-button
            type="button"
            size="small"
            variant="outlined"
            label="Add item"
            @click="addItem"
          />
        </div>

        <AdminEmpty
          v-if="!menuItems.length"
          title="No items yet"
          description="Add a top-level link, then nest children if needed."
        />

        <div v-else class="admin-menu-tree">
          <div
            v-for="(item, index) in menuItems"
            :key="`item-${index}`"
            class="admin-menu-tree-item"
          >
            <div class="admin-menu-tree-toolbar">
              <span class="admin-menu-tree-index">{{ index + 1 }}</span>
              <div class="admin-menu-tree-move">
                <button
                  type="button"
                  class="admin-overflow-trigger"
                  aria-label="Move up"
                  :disabled="index === 0"
                  @click="moveItem(index, -1)"
                >
                  <nui-icon icon="mdi:chevron-up" width="1em" height="1em" />
                </button>
                <button
                  type="button"
                  class="admin-overflow-trigger"
                  aria-label="Move down"
                  :disabled="index === menuItems.length - 1"
                  @click="moveItem(index, 1)"
                >
                  <nui-icon icon="mdi:chevron-down" width="1em" height="1em" />
                </button>
              </div>
              <AdminRowActions :actions="itemActions(index)" />
            </div>
            <div class="admin-menu-tree-row">
              <FieldText
                :model-value="item.label"
                label="Label"
                dense
                @update:model-value="item.label = $event"
              />
              <FieldText
                :model-value="item.href"
                label="Href"
                dense
                @update:model-value="item.href = $event"
              />
            </div>

            <div
              v-if="item.children?.length"
              class="admin-menu-tree-children"
            >
              <div
                v-for="(child, cIndex) in item.children"
                :key="`child-${index}-${cIndex}`"
                class="admin-menu-tree-item admin-menu-tree-item--child"
              >
                <div class="admin-menu-tree-toolbar">
                  <span class="admin-menu-tree-index">
                    {{ index + 1 }}.{{ cIndex + 1 }}
                  </span>
                  <div class="admin-menu-tree-move">
                    <button
                      type="button"
                      class="admin-overflow-trigger"
                      aria-label="Move child up"
                      :disabled="cIndex === 0"
                      @click="moveChild(index, cIndex, -1)"
                    >
                      <nui-icon icon="mdi:chevron-up" width="1em" height="1em" />
                    </button>
                    <button
                      type="button"
                      class="admin-overflow-trigger"
                      aria-label="Move child down"
                      :disabled="cIndex === (item.children?.length || 0) - 1"
                      @click="moveChild(index, cIndex, 1)"
                    >
                      <nui-icon
                        icon="mdi:chevron-down"
                        width="1em"
                        height="1em"
                      />
                    </button>
                  </div>
                  <AdminRowActions :actions="childActions(index, cIndex)" />
                </div>
                <div class="admin-menu-tree-row">
                  <FieldText
                    :model-value="child.label"
                    label="Label"
                    dense
                    @update:model-value="child.label = $event"
                  />
                  <FieldText
                    :model-value="child.href"
                    label="Href"
                    dense
                    @update:model-value="child.href = $event"
                  />
                </div>
              </div>
            </div>
          </div>
        </div>

        <details class="admin-menu-advanced">
          <summary class="admin-muted">Advanced JSON</summary>
          <FieldJson
            :model-value="menuItems"
            label="Items JSON"
            :rows="8"
            @update:model-value="onItems"
          />
        </details>
      </div>

      <div slot="footer" class="admin-actions">
        <nui-button
          v-if="editingSlug"
          type="button"
          variant="outlined"
          label="Duplicate"
          @click="duplicateDraft"
        />
        <nui-button
          type="button"
          variant="outlined"
          label="Cancel"
          @click="closeDialog"
        />
        <nui-button
          type="button"
          variant="filled"
          :label="saving ? 'Saving…' : 'Save menu'"
          :disabled.prop="saving"
          @click="save"
        />
      </div>
    </nui-dialog>
  </div>
</template>

<script setup lang="ts">
import { MENUS_COLUMNS as columns } from './constants'
import { useMenusPage } from './use_menus_page'

const {
  dialogOpen,
  slug,
  label,
  locale,
  editingSlug,
  menuItems,
  rows,
  error,
  loading,
  saving,
  dialogTitle,
  primary,
  more,
  closeDialog,
  duplicateDraft,
  onItems,
  addItem,
  moveItem,
  moveChild,
  itemActions,
  childActions,
  save,
  rowActions,
} = useMenusPage()
</script>

<style lang="scss" src="./_index.scss" />
