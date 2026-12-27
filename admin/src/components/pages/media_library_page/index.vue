<template>
  <div>
    <AdminPageHeader
      title="Media"
      description="Upload library — reference assets by id in page props."
      :primary="primary"
      :more="more"
    />

    <p v-if="error" class="admin-form-error">{{ error }}</p>

    <div class="admin-list-toolbar">
      <div class="admin-filter-chips">
        <button
          v-for="chip in folders"
          :key="chip"
          type="button"
          class="admin-filter-chip"
          :class="{ 'is-active': activeFolder === chip }"
          @click="activeFolder = chip"
        >
          {{ chip }}
        </button>
      </div>
      <div class="admin-filter-chips" role="group" aria-label="View">
        <button
          type="button"
          class="admin-filter-chip admin-filter-chip--icon"
          :class="{ 'is-active': view === 'grid' }"
          aria-label="Grid view"
          :aria-pressed="view === 'grid'"
          @click="view = 'grid'"
        >
          <nui-icon icon="mdi:view-grid-outline" width="1.1em" height="1.1em" />
        </button>
        <button
          type="button"
          class="admin-filter-chip admin-filter-chip--icon"
          :class="{ 'is-active': view === 'list' }"
          aria-label="List view"
          :aria-pressed="view === 'list'"
          @click="view = 'list'"
        >
          <nui-icon icon="mdi:view-list-outline" width="1.1em" height="1.1em" />
        </button>
      </div>
    </div>

    <template v-if="view === 'grid'">
      <AdminMediaSkeleton v-if="loading" :cards="8" />
      <template v-else>
        <div v-if="selected.length" class="admin-bulk-bar">
          <span class="admin-muted">{{ selected.length }} selected</span>
          <nui-button
            v-for="action in bulkActions"
            :key="action.id"
            type="button"
            size="small"
            :variant="action.variant || 'outlined'"
            :label="action.label"
            @click="action.onClick"
          />
          <nui-button
            type="button"
            size="small"
            variant="outlined"
            label="Clear"
            @click="selected = []"
          />
        </div>
        <div v-if="!visibleRows.length">
          <AdminEmpty title="No media yet." description="Upload your first asset." />
        </div>
        <div v-else class="admin-media-grid">
          <div
            v-for="row in visibleRows"
            :key="String(row.id)"
            class="admin-media-card"
            :class="{ 'is-selected': selected.includes(String(row.id)) }"
            @click="toggleSelect(String(row.id))"
          >
            <div class="admin-media-card-thumb">
              <img
                v-if="String(row.mime || '').startsWith('image/') && thumb(row)"
                :src="thumb(row)"
                :alt="String(row.alt || row.filename)"
              />
              <span v-else>{{ row.mime || 'file' }}</span>
            </div>
            <p class="admin-media-card-name">{{ row.filename }}</p>
            <p class="admin-media-card-meta">{{ row.size }}</p>
            <AdminRowActions :actions="rowActions(row)" />
          </div>
        </div>
      </template>
    </template>
    <CollectionList
      v-else
      :loading="loading"
      :columns="columns"
      :rows="visibleRows"
      :selectable="true"
      :selected="selected"
      :bulk-actions="bulkActions"
      :row-actions-for="rowActions"
      searchable
      storage-key="media"
      empty-label="No media yet."
      @update:selected="selected = $event"
    />

    <nui-dialog
      v-if="showUploadDialog"
      visible
      header="Upload media"
      width="36rem"
      dismissable-mask
      @hide="closeUploadDialog"
    >
      <div class="admin-form admin-media-upload">
        <label
          class="admin-media-picker-dropzone"
          :class="{
            'is-dragover': dragOver,
            'has-preview': Boolean(previewUrl),
          }"
          @dragover.prevent="dragOver = true"
          @dragleave.prevent="dragOver = false"
          @drop.prevent="onDrop"
        >
          <input
            ref="fileInput"
            type="file"
            class="admin-media-picker-file"
            @change="onFileInput"
          />
          <img
            v-if="previewUrl"
            :src="previewUrl"
            :alt="pendingFile?.name || 'Preview'"
            class="admin-media-picker-preview"
          />
          <span v-else-if="pendingFile" class="admin-media-picker-filename">
            {{ pendingFile.name }}
          </span>
          <span v-else>Drop a file here, or click to browse</span>
        </label>
        <p
          v-if="pendingFile && previewUrl"
          class="admin-muted admin-media-picker-filename-note"
        >
          {{ pendingFile.name }}
        </p>
        <FieldText
          :model-value="alt"
          label="Alt text"
          placeholder="Optional alt"
          @update:model-value="alt = $event"
        />
        <FieldText
          :model-value="folder"
          label="Folder"
          placeholder="optional/folder"
          @update:model-value="folder = $event"
        />
      </div>
      <div slot="footer" class="admin-actions">
        <nui-button
          type="button"
          variant="outlined"
          label="Cancel"
          @click="closeUploadDialog"
        />
        <nui-button
          type="button"
          variant="filled"
          :label="uploading ? 'Uploading…' : 'Upload'"
          :disabled.prop="uploading || !pendingFile"
          @click="upload"
        />
      </div>
    </nui-dialog>

    <Teleport to="body">
      <div v-if="detail" class="admin-drawer" role="dialog" aria-modal="true">
        <div class="admin-drawer-head">
          <h2 style="margin: 0; font-size: 1rem">{{ detail.filename }}</h2>
          <nui-button
            type="button"
            variant="outlined"
            label="Close"
            @click="detail = null"
          />
        </div>
        <div class="admin-drawer-body">
          <FieldText
            :model-value="String(detail.alt || '')"
            label="Alt"
            @update:model-value="patchDetail('alt', $event)"
          />
          <FieldText
            :model-value="String(detail.folder || '')"
            label="Folder"
            @update:model-value="patchDetail('folder', $event)"
          />
          <p class="admin-muted" style="font-size: 0.75rem">
            id: {{ detail.id }}
          </p>
          <div class="admin-actions">
            <nui-button
              type="button"
              variant="outlined"
              label="Copy URL"
              @click="copyUrl(detail)"
            />
            <nui-button
              type="button"
              variant="outlined"
              label="Copy ID"
              @click="copyId(String(detail.id))"
            />
          </div>
        </div>
      </div>
    </Teleport>
  </div>
</template>

<script setup lang="ts">
import { MEDIA_LIBRARY_COLUMNS as columns } from './constants'
import { useMediaLibraryPage } from './use_media_library_page'

const {
  rows,
  loading,
  uploading,
  dragOver,
  error,
  alt,
  folder,
  showUploadDialog,
  pendingFile,
  previewUrl,
  fileInput,
  view,
  selected,
  showTrash,
  activeFolder,
  detail,
  folders,
  visibleRows,
  primary,
  more,
  bulkActions,
  closeUploadDialog,
  thumb,
  onFileInput,
  onDrop,
  upload,
  toggleSelect,
  copyUrl,
  copyId,
  patchDetail,
  rowActions,
} = useMediaLibraryPage()
</script>

<style lang="scss" src="./_index.scss" />
