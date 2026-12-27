import {
  FOOTER_SEPARATOR_DOT,
  FOOTER_TEMPLATE_HOME,
  FOOTER_TEMPLATE_OPTIONS,
  type FooterLink,
  type FooterSeparatorId,
  type FooterTemplateId,
  type FooterTemplatesMap,
  normalizeFooterGlobalData,
} from '@shared_modules'
import { computed, onMounted, ref } from 'vue'
import { useAdminToast } from '../../../../composables/use_toast'
import type { AdminViewport } from '../../../ui/viewport'
import { FOOTER_SEPARATOR_SELECT_OPTIONS } from '../constants'
import type {
  Ctx,
  FooterGlobalEditorEmit,
  FooterGlobalEditorProps,
} from '../types'
import { closeAddLink as closeAddLinkUtil } from './close_add_link'
import { confirmAddLink as confirmAddLinkUtil } from './confirm_add_link'
import { emitNormalized as emitNormalizedUtil } from './emit_normalized'
import { isValidFooterHref as isValidFooterHrefUtil } from './is_valid_footer_href'
import { onLinkInput as onLinkInputUtil } from './on_link_input'
import { openAddLink as openAddLinkUtil } from './open_add_link'
import { patchActive as patchActiveUtil } from './patch_active'
import { removeLink as removeLinkUtil } from './remove_link'
import { setBrand as setBrandUtil } from './set_brand'
import { setLinkField as setLinkFieldUtil } from './set_link_field'
import { setMenuSlug as setMenuSlugUtil } from './set_menu_slug'
import { setSeparator as setSeparatorUtil } from './set_separator'

export function useFooterGlobalEditor(
  props: FooterGlobalEditorProps,
  emit: FooterGlobalEditorEmit
) {
  const toast = useAdminToast()

  const year = new Date().getFullYear()

  const activeId = ref<FooterTemplateId>(FOOTER_TEMPLATE_HOME)

  const viewport = ref<AdminViewport>('desktop')

  const locale = computed(() => props.locale || 'en')

  const separatorSelectOptions = FOOTER_SEPARATOR_SELECT_OPTIONS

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

  const addOpen = ref(false)

  const draftLabel = ref('')

  const draftHref = ref('')

  const canSubmitDraft = computed(() => {
    return Boolean(draftLabel.value.trim() && draftHref.value.trim())
  })

  const ctx: Ctx = {
    toast,
    props,
    emit,
    year,
    activeId,
    viewport,
    locale,
    separatorSelectOptions,
    normalized,
    templates,
    menuSlug,
    activeOption,
    activeBrand,
    activeLinks,
    activeSeparator,
    addOpen,
    draftLabel,
    draftHref,
    canSubmitDraft,
    emitNormalized,
    setMenuSlug,
    patchActive,
    setBrand,
    setSeparator,
    setLinkField,
    onLinkInput,
    isValidFooterHref,
    openAddLink,
    closeAddLink,
    confirmAddLink,
    removeLink,
  }

  function emitNormalized(patch: Record<string, unknown>) {
    return emitNormalizedUtil(ctx, patch)
  }

  function setMenuSlug(value: string) {
    return setMenuSlugUtil(ctx, value)
  }

  function patchActive(next: {
    brand?: string
    links?: FooterLink[]
    separator?: FooterSeparatorId
  }) {
    return patchActiveUtil(ctx, next)
  }

  function setBrand(value: string) {
    return setBrandUtil(ctx, value)
  }

  function setSeparator(value: string) {
    return setSeparatorUtil(ctx, value)
  }

  function setLinkField(index: number, key: 'label' | 'href', value: string) {
    return setLinkFieldUtil(ctx, index, key, value)
  }

  function onLinkInput(index: number, key: 'label' | 'href', event: Event) {
    return onLinkInputUtil(ctx, index, key, event)
  }

  function isValidFooterHref(href: string) {
    return isValidFooterHrefUtil(ctx, href)
  }

  function openAddLink() {
    return openAddLinkUtil(ctx)
  }

  function closeAddLink() {
    return closeAddLinkUtil(ctx)
  }

  function confirmAddLink() {
    return confirmAddLinkUtil(ctx)
  }

  function removeLink(index: number) {
    return removeLinkUtil(ctx, index)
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

  return {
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
  }
}
