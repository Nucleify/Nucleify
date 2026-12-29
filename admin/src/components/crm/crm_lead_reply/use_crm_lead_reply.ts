import { getReplySnippets, leadLocale } from 'nuc_crm'
import { computed, reactive, ref, watch } from 'vue'
import type {
  CrmLeadReplyBusy,
  CrmLeadReplyEmit,
  CrmLeadReplyProps,
} from './types'

import { apiRequest, flashToast, resolveApiHandleData } from '@shared_modules'

export function useCrmLeadReply(
  props: CrmLeadReplyProps,
  emit: CrmLeadReplyEmit
) {
  const busy = ref<CrmLeadReplyBusy>('')
  const locale = ref<string>(props.defaultLocale)
  const edit = reactive({ category: '', subject: '', body: '' })

  const openDraft = computed(() =>
    props.drafts.find((draft) => draft.status === 'draft')
  )
  const closedDrafts = computed(() =>
    props.drafts.filter(
      (draft) => draft.status !== 'draft' && draft.status !== 'discarded'
    )
  )

  watch(
    openDraft,
    (draft) => {
      edit.category = draft?.category ?? 'general_question'
      edit.subject = draft?.subject ?? ''
      edit.body = draft?.body ?? ''
    },
    { immediate: true }
  )

  const snippets = computed(() =>
    getReplySnippets(openDraft.value?.language === 'pl' ? 'pl' : 'en')
  )

  const localeOptions = computed(() => [
    {
      label: `Auto (${leadLocale(props.lead).toUpperCase()})`,
      value: 'auto',
    },
    { label: 'English', value: 'en' },
    { label: 'Polski', value: 'pl' },
  ])

  function statusClass(status: string) {
    if (status === 'sent') return 'admin-badge--ok'
    if (status === 'failed') return 'admin-badge--danger'
    return 'admin-badge--info'
  }

  function insertSnippet(text: string) {
    const marker = /\n\n(Best regards|Pozdrawiamy),/
    edit.body = marker.test(edit.body)
      ? edit.body.replace(marker, `\n\n${text}\n\n$1,`)
      : `${edit.body.trimEnd()}\n\n${text}`
  }

  function draftsPath() {
    return `/api/admin/crm/leads/${props.lead.id}/drafts`
  }

  async function run(
    kind: CrmLeadReplyBusy,
    payload: Record<string, unknown>,
    success: string
  ) {
    busy.value = kind
    try {
      const result = resolveApiHandleData<{
        sent?: boolean
        error?: string | null
      }>(await apiRequest<{
        sent?: boolean
        error?: string | null
      }>(draftsPath(), 'POST', payload))
      if (result?.error && payload.sendEmail) flashToast(result.error, 'error')
      else flashToast(success, 'success')
      emit('changed')
      return result
    } catch (e) {
      flashToast(typeof e === 'string' ? e : (e instanceof Error && e.message ? e.message : "Couldn't update the draft. Try again."), 'error')
      return null
    } finally {
      busy.value = ''
    }
  }

  function create() {
    void run(
      'create',
      {
        action: 'create',
        locale: locale.value === 'auto' ? undefined : locale.value,
      },
      'Draft created.'
    )
  }

  function save() {
    if (!openDraft.value) return
    void run(
      'save',
      { action: 'save', draftId: openDraft.value.id, ...edit },
      'Draft saved.'
    )
  }

  function discard() {
    if (!openDraft.value) return
    void run(
      'save',
      { action: 'discard', draftId: openDraft.value.id },
      'Draft discarded.'
    )
  }

  async function approve(sendEmail: boolean) {
    if (!openDraft.value) return
    if (!sendEmail && import.meta.client) {
      await navigator.clipboard
        ?.writeText(`${edit.subject}\n\n${edit.body}`)
        .catch(() => undefined)
    }
    await run(
      sendEmail ? 'send' : 'copy',
      {
        action: 'approve',
        draftId: openDraft.value.id,
        subject: edit.subject,
        body: edit.body,
        sendEmail,
      },
      sendEmail ? 'Reply sent.' : 'Approved and copied to clipboard.'
    )
  }

  return {
    busy,
    locale,
    edit,
    openDraft,
    closedDrafts,
    snippets,
    localeOptions,
    statusClass,
    insertSnippet,
    create,
    save,
    discard,
    approve,
  }
}
