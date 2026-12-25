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
import { FOOTER_SEPARATOR_DOT, FOOTER_SEPARATOR_OPTIONS, FOOTER_TEMPLATE_HOME, FOOTER_TEMPLATE_OPTIONS, isFooterSeparatorId, type FooterLink, type FooterSeparatorId, type FooterTemplateId, type FooterTemplatesMap, normalizeFooterGlobalData } from '@shared_modules'

import { useAdminToast } from '../../composables/use_toast'
import type { AdminViewport } from '../ui/viewport'

const toast = useAdminToast()

const props = defineProps<{
  modelValue: Record<string, unknown>
  locale?: string
}>()

const emit = defineEmits<{
  'update:modelValue': [value: Record<string, unknown>]
}>()

const year = new Date().getFullYear()
const activeId = ref<FooterTemplateId>(FOOTER_TEMPLATE_HOME)
const viewport = ref<AdminViewport>('desktop')
const locale = computed(() => props.locale || 'en')

const separatorSelectOptions = FOOTER_SEPARATOR_OPTIONS.map((row) => ({
  label: row.label,
  value: row.value,
}))

const normalized = computed(() =>
  normalizeFooterGlobalData(props.modelValue, locale.value)
)

const templates = computed(
  () => normalized.value.templates as FooterTemplatesMap
)

const menuSlug = computed(() => String(normalized.value.menuSlug || ''))

const activeOption = computed(() =>
  FOOTER_TEMPLATE_OPTIONS.find((opt) => opt.value === activeId.value)
)

const activeBrand = computed(
  () => templates.value[activeId.value]?.brand || ''
)

const activeLinks = computed(
  (): FooterLink[] => templates.value[activeId.value]?.links || []
)

const activeSeparator = computed(
  (): FooterSeparatorId =>
    templates.value[activeId.value]?.separator || FOOTER_SEPARATOR_DOT
)

function emitNormalized(patch: Record<string, unknown>) {
  emit('update:modelValue', {
    ...normalized.value,
    ...patch,
  })
}

function setMenuSlug(value: string) {
  emitNormalized({ menuSlug: value })
}

function patchActive(next: {
  brand?: string
  links?: FooterLink[]
  separator?: FooterSeparatorId
}) {
  const current = templates.value[activeId.value]
  emitNormalized({
    templates: {
      ...templates.value,
      [activeId.value]: {
        brand: next.brand ?? current.brand,
        links: next.links ?? current.links,
        separator: next.separator ?? current.separator,
      },
    },
  })
}

function setBrand(value: string) {
  patchActive({ brand: value })
}

function setSeparator(value: string) {
  if (!isFooterSeparatorId(value)) return
  patchActive({ separator: value })
}

function setLinkField(
  index: number,
  key: 'label' | 'href',
  value: string
) {
  const links = activeLinks.value.map((row) => ({ ...row }))
  const row = links[index]
  if (!row) return
  row[key] = value
  patchActive({ links })
}

function onLinkInput(
  index: number,
  key: 'label' | 'href',
  event: Event
) {
  const target = event.target as HTMLInputElement | null
  setLinkField(index, key, target?.value ?? '')
}

const addOpen = ref(false)
const draftLabel = ref('')
const draftHref = ref('')

const canSubmitDraft = computed(() => {
  return Boolean(draftLabel.value.trim() && draftHref.value.trim())
})

function isValidFooterHref(href: string) {
  if (href.startsWith('/')) return true
  try {
    const url = new URL(href)
    return url.protocol === 'http:' || url.protocol === 'https:'
  } catch {
    return false
  }
}

function openAddLink() {
  draftLabel.value = ''
  draftHref.value = ''
  addOpen.value = true
}

function closeAddLink() {
  addOpen.value = false
}

function confirmAddLink() {
  const label = draftLabel.value.trim()
  const href = draftHref.value.trim()
  if (!label) {
    toast.error('Enter a label for this link.')
    return
  }
  if (!href) {
    toast.error('Enter a URL for this link.')
    return
  }
  if (!isValidFooterHref(href)) {
    toast.error(
      'Use a full URL (https://…) or a site path starting with /.'
    )
    return
  }
  // Empty rows are stripped by normalizeFooterGlobalData — only persist filled links.
  patchActive({
    links: [...activeLinks.value, { label, href }],
  })
  toast.success('Link added.')
  closeAddLink()
}

function removeLink(index: number) {
  const links = [...activeLinks.value]
  links.splice(index, 1)
  patchActive({ links })
}

onMounted(() => {
  const next = normalizeFooterGlobalData(props.modelValue, locale.value)
  if (next.menuSlug === 'footer') {
    next.menuSlug = ''
  }
  if (JSON.stringify(next) !== JSON.stringify(props.modelValue)) {
    emit('update:modelValue', next)
  }
})
</script>

<style lang="scss">
.admin-footer {
  &-editor {
    display: flex;
    flex-direction: column;
    gap: 1.25rem;

    &-lead {
      margin: 0;
      color: var(--admin-muted);
      font-size: 0.92rem;
      line-height: 1.45;
      max-width: 42rem;

      strong {
        color: var(--admin-text);
        font-weight: 600;
      }
    }

    &-pages {
      display: grid;
      grid-template-columns: repeat(3, minmax(0, 1fr));
      gap: 0.5rem;
    }

    @media (max-width: 720px) {
      &-pages {
        grid-template-columns: 1fr;
      }
    }

    &-page {
      display: flex;
      flex-direction: column;
      align-items: flex-start;
      gap: 0.2rem;
      padding: 0.7rem 0.85rem;
      border: 1px solid var(--admin-border);
      background: transparent;
      color: var(--admin-muted);
      font: inherit;
      text-align: left;
      cursor: pointer;

      &.is-active {
        border-color: var(--admin-text);
        color: var(--admin-text);
        background: var(--admin-surface);
      }

      &-label {
        font-size: 0.95rem;
        font-weight: 600;
      }

      &-path {
        font-size: 0.75rem;
        opacity: 0.75;
      }
    }

    &-advanced {
      margin-top: 0.25rem;
      padding: 0.75rem 0.9rem;
      border: 1px dashed var(--admin-border);

      summary {
        cursor: pointer;
        color: var(--admin-muted);
        font-size: 0.85rem;
      }

      &[open] summary {
        margin-bottom: 0.25rem;
        color: var(--admin-text);
      }
    }

    &-preview-head {
      display: flex;
      flex-wrap: wrap;
      align-items: center;
      justify-content: space-between;
      gap: 0.5rem 1rem;
    }
  }

  &-preview {
    &-shell {
      width: 100%;
      overflow: auto;
      padding: 0.65rem;
      border: 1px solid var(--admin-border);
      background: #070b12
        linear-gradient(
        180deg,
        rgba(40, 80, 140, 0.08),
        transparent 40%
        );

      &.is-mobile {
        max-width: 390px;
      }

      &.is-tablet {
        max-width: 834px;
      }
    }
  }

  &-preview {
    display: flex;
    flex-wrap: wrap;
    align-items: center;
    justify-content: space-between;
    gap: 1rem;
    padding: 1.15rem 0 0.15rem;
    border-top: 1px solid rgba(140, 170, 210, 0.22);
    color: rgba(180, 195, 215, 0.72);
    font-size: 0.8rem;

    &.is-stacked {
      flex-direction: column;
      align-items: flex-start;
    }

    &-brand {
      color: rgba(160, 175, 195, 0.7);
      white-space: nowrap;
    }

    &-links {
      display: flex;
      flex-wrap: wrap;
      align-items: center;
      gap: 0.2rem 0;
    }

    &-link {
      display: inline-flex;
      align-items: center;
      color: rgba(190, 205, 220, 0.78);
      text-decoration: none;

      &:not(:first-child)::before {
        content: '·';
        margin-inline: 0.6rem;
        color: rgba(190, 205, 220, 0.78);
        font-size: 1.15em;
        font-weight: 700;
        line-height: 1;
        opacity: 0.9;
        pointer-events: none;
      }
    }

    &[data-sep='bullet'] &-link:not(:first-child)::before {
      content: '•';
      font-size: 0.85em;
      font-weight: 600;
    }

    &[data-sep='pipe'] &-link:not(:first-child)::before {
      content: '|';
      font-size: 0.9em;
      font-weight: 500;
      opacity: 0.55;
    }

    &[data-sep='slash'] &-link:not(:first-child)::before {
      content: '/';
      font-size: 0.95em;
      font-weight: 500;
      opacity: 0.55;
    }

    &[data-sep='none'] &-link:not(:first-child)::before {
      content: none;
      margin-inline: 0;
    }

    &[data-sep='none'] &-links {
      gap: 0.65rem 1rem;
    }

    &-empty {
      color: rgba(160, 175, 195, 0.55);
    }
  }

  &-links {
    &-head {
      display: flex;
      align-items: flex-start;
      justify-content: space-between;
      gap: 1rem;
      margin-bottom: 0.65rem;
    }

    &-table {
      display: flex;
      flex-direction: column;
      gap: 0.4rem;
    }

    &-cols,
    &-row {
      display: grid;
      grid-template-columns: minmax(7rem, 0.35fr) minmax(12rem, 1fr) 2.25rem;
      gap: 0.5rem;
      align-items: center;
    }

    &-cols {
      padding: 0 0.15rem;
      font-size: 0.7rem;
      letter-spacing: 0.04em;
      text-transform: uppercase;
      color: var(--admin-muted);
    }

    &-input {
      width: 100%;
      min-height: 2.25rem;
      padding: 0.4rem 0.65rem;
      border: 1px solid var(--admin-border);
      background: var(--admin-bg, transparent);
      color: var(--admin-text);
      font: inherit;
      font-size: 0.9rem;

      &:focus {
        outline: 1px solid var(--admin-text);
        outline-offset: 0;
      }
    }

    &-remove {
      min-width: 2.25rem;
      padding-inline: 0;
      font-size: 1.1rem;
      line-height: 1;
    }
  }
}
</style>
