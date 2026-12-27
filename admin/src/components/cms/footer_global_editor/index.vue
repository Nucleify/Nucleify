<template>
  <div class="admin-footer-editor">
    <p class="admin-footer-editor-lead">
      This is the thin bar at the bottom of the closing section
      (<strong>© brand + links</strong>). Home, investor, and
      migrations-company each have their own set — pick a page below and edit
      that set.
    </p>

    <div class="admin-footer-editor-pages" role="tablist">
      <button
        v-for="opt in FOOTER_TEMPLATE_OPTIONS"
        :key="opt.value"
        type="button"
        role="tab"
        class="admin-footer-editor-page"
        :class="{ 'is-active': activeId === opt.value }"
        :aria-selected="activeId === opt.value"
        @click="activeId = opt.value"
      >
        <span class="admin-footer-editor-page-label">{{ opt.label }}</span>
        <span class="admin-footer-editor-page-path">{{ opt.page }}</span>
      </button>
    </div>

    <p class="admin-form-hint">{{ activeOption?.description }}</p>

    <div class="admin-footer-editor-preview-head">
      <p class="admin-form-label">How it looks on the site</p>
      <AdminViewportToggle v-model="viewport" label="" />
    </div>

    <div
      class="admin-footer-preview-shell"
      :class="`is-${viewport}`"
      aria-live="polite"
    >
      <div
        class="admin-footer-preview"
        :class="{ 'is-stacked': viewport === 'mobile' }"
        :data-sep="activeSeparator"
      >
        <span class="admin-footer-preview-brand"
          >© {{ year }} {{ activeBrand || 'Brand' }}</span
        >
        <nav class="admin-footer-preview-links" aria-label="Footer preview">
          <span
            v-for="(link, i) in activeLinks"
            :key="`${link.label}-${i}`"
            class="admin-footer-preview-link"
            >{{ link.label || 'Link' }}</span
          >
          <span v-if="!activeLinks.length" class="admin-footer-preview-empty"
            >No links</span
          >
        </nav>
      </div>
    </div>

    <FieldText
      :model-value="activeBrand"
      label="Brand name"
      description="Text after © year"
      @update:model-value="setBrand"
    />

    <FieldSelect
      :model-value="activeSeparator"
      label="Link separator"
      description="Glyph between links (or none)"
      :options="separatorSelectOptions"
      @update:model-value="setSeparator"
    />

    <div class="admin-footer-links">
      <div class="admin-footer-links-head">
        <div>
          <p class="admin-form-label">Links for this page</p>
          <p class="admin-form-hint">
            Visitors see these in the bar above. Add, edit, or remove rows.
          </p>
        </div>
        <button
          type="button"
          class="admin-control-btn admin-control-btn--filled"
          @click="openAddLink"
        >
          Add link
        </button>
      </div>

      <div v-if="activeLinks.length" class="admin-footer-links-table">
        <div class="admin-footer-links-cols" aria-hidden="true">
          <span>Label</span>
          <span>URL</span>
          <span></span>
        </div>
        <div
          v-for="(link, index) in activeLinks"
          :key="index"
          class="admin-footer-links-row"
        >
          <input
            class="admin-footer-links-input"
            type="text"
            :value="link.label"
            placeholder="Docs"
            :aria-label="`Link ${index + 1} label`"
            @input="onLinkInput(index, 'label', $event)"
          />
          <input
            class="admin-footer-links-input"
            type="url"
            :value="link.href"
            placeholder="https://"
            :aria-label="`Link ${index + 1} URL`"
            @input="onLinkInput(index, 'href', $event)"
          />
          <button
            type="button"
            class="admin-control-btn admin-footer-links-remove"
            :aria-label="`Remove link ${index + 1}`"
            @click="removeLink(index)"
          >
            ×
          </button>
        </div>
      </div>
      <p v-else class="admin-muted">
        No links yet — add one, or use More → Reset to defaults.
      </p>
    </div>

    <details class="admin-footer-editor-advanced">
      <summary>Optional: override with a Menus entry</summary>
      <p class="admin-form-hint" style="margin-top: 0.65rem">
        Leave empty to use the links above. Only set this if you manage footer
        links in <strong>Collections → Menus</strong> instead. Pages can also
        pick their own Footer menu in the page sidebar.
      </p>
      <FieldMenuSlug
        :model-value="menuSlug"
        label="Shared menu (optional)"
        description="If set and the menu has items, those links replace the template links site-wide for pages that inherit this default."
        :locale="locale"
        placeholder="— Use template links —"
        @update:model-value="setMenuSlug"
      />
    </details>

    <nui-dialog
      v-if="addOpen"
      visible
      header="Add footer link"
      dismissable-mask
      @hide="closeAddLink"
    >
      <form
        id="admin-footer-add-link"
        class="admin-form"
        style="max-width: none"
        novalidate
        @submit.prevent="confirmAddLink"
        @keydown.enter.prevent="confirmAddLink"
      >
        <FieldText
          :model-value="draftLabel"
          label="Label"
          placeholder="Docs"
          @update:model-value="draftLabel = $event"
        />
        <FieldText
          :model-value="draftHref"
          label="URL"
          placeholder="https://"
          @update:model-value="draftHref = $event"
        />
      </form>
      <div slot="footer" class="admin-actions">
        <nui-button
          type="button"
          variant="outlined"
          label="Cancel"
          @click="closeAddLink"
        />
        <nui-button
          type="button"
          variant="filled"
          label="Add link"
          :disabled.prop="!canSubmitDraft"
          @click="confirmAddLink"
        />
      </div>
    </nui-dialog>
  </div>
</template>

<script setup lang="ts">
import { FOOTER_TEMPLATE_OPTIONS } from '@shared_modules'
import type { FooterGlobalEditorEmit, FooterGlobalEditorProps } from './types'
import { useFooterGlobalEditor } from './utils'

const props = defineProps<FooterGlobalEditorProps>()

const emit = defineEmits<FooterGlobalEditorEmit>()

const {
  year,
  activeId,
  viewport,
  locale,
  separatorSelectOptions,
  menuSlug,
  activeOption,
  activeBrand,
  activeLinks,
  activeSeparator,
  addOpen,
  draftLabel,
  draftHref,
  canSubmitDraft,
  setMenuSlug,
  setBrand,
  setSeparator,
  onLinkInput,
  openAddLink,
  closeAddLink,
  confirmAddLink,
  removeLink,
} = useFooterGlobalEditor(props, emit)
</script>

<style lang="scss" src="./_index.scss" />
