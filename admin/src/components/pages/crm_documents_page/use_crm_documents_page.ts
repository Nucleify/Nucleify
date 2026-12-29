import type { AdminAction } from '@admin'
import { useCrmLeads, useCrmSummary } from '@admin'
import { useHead } from '#imports'
import {
  type CrmDocumentKind,
  filterCrmDocuments,
  getCrmDocumentLocale,
  type NucCrmDocumentInterface,
} from 'nuc_crm'
import { computed, onMounted, ref } from 'vue'

import { apiRequest, flashToast, resolveApiHandleData } from '@shared_modules'

export function useCrmDocumentsPage() {
  useHead({ title: 'CRM · Documents' })

  const { permissions, ensure: ensureSummary } = useCrmSummary()
  const { leads, ensure: ensureLeads } = useCrmLeads()

  const documents = ref<NucCrmDocumentInterface[]>([])
  const loading = ref(true)
  const error = ref('')
  const search = ref('')
  const kind = ref('all')
  const locale = ref('all')
  const editorOpen = ref(false)
  const editorKind = ref<CrmDocumentKind>('html')
  const editing = ref<NucCrmDocumentInterface | null>(null)
  const previewing = ref<NucCrmDocumentInterface | null>(null)
  const deleting = ref<NucCrmDocumentInterface | null>(null)

  const rows = computed(() =>
    filterCrmDocuments(documents.value, {
      kind: kind.value as 'all' | CrmDocumentKind,
      locale: locale.value as 'all' | 'en' | 'pl',
      search: search.value,
    }).map((doc) => ({
      ...doc,
      locale: getCrmDocumentLocale(doc).toUpperCase(),
      placeholdersLabel: doc.placeholders.length
        ? doc.placeholders.slice(0, 6).join(', ') +
          (doc.placeholders.length > 6 ? '…' : '')
        : '—',
      updated: new Date(doc.updated_at).toLocaleDateString(),
    }))
  )

  async function load() {
    loading.value = true
    error.value = ''
    try {
      documents.value =
        (resolveApiHandleData<NucCrmDocumentInterface[]>(await apiRequest<NucCrmDocumentInterface[]>(
          '/api/admin/crm/documents'
        ))) ?? []
    } catch (e) {
      error.value = e instanceof Error ? e.message : 'Failed to load documents'
    } finally {
      loading.value = false
    }
  }

  function openEditor(
    nextKind: CrmDocumentKind,
    doc: NucCrmDocumentInterface | null
  ) {
    editorKind.value = nextKind
    editing.value = doc
    editorOpen.value = true
  }

  function onSaved(doc: NucCrmDocumentInterface) {
    editorOpen.value = false
    const index = documents.value.findIndex((row) => row.id === doc.id)
    documents.value =
      index === -1
        ? [...documents.value, doc]
        : documents.value.map((row) => (row.id === doc.id ? doc : row))
  }

  async function openPdf(doc: NucCrmDocumentInterface) {
    try {
      const result = resolveApiHandleData<{ url?: string }>(await apiRequest<{ url?: string }>(
        `/api/admin/crm/documents/${doc.id}/preview`,
        'POST',
        {}
      ))
      if (result?.url) window.open(result.url, '_blank', 'noopener')
    } catch (e) {
      flashToast(typeof e === 'string' ? e : (e instanceof Error && e.message ? e.message : "Couldn't open the PDF."), 'error')
    }
  }

  async function onDelete() {
    const doc = deleting.value
    deleting.value = null
    if (!doc) return
    try {
      resolveApiHandleData(await apiRequest(`/api/admin/crm/documents/${doc.id}`, 'DELETE'))
      documents.value = documents.value.filter((row) => row.id !== doc.id)
      flashToast('Document deleted.', 'success')
    } catch (e) {
      flashToast(typeof e === 'string' ? e : (e instanceof Error && e.message ? e.message : "Couldn't delete the document."), 'error')
    }
  }

  function findDoc(row: Record<string, unknown>) {
    return documents.value.find((doc) => doc.id === row.id) ?? null
  }

  function rowActions(row: Record<string, unknown>): AdminAction[] {
    const doc = findDoc(row)
    if (!doc) return []
    const actions: AdminAction[] = [
      {
        id: 'preview',
        label: doc.kind === 'pdf' ? 'Open PDF' : 'Preview',
        onClick: () =>
          doc.kind === 'pdf' ? openPdf(doc) : void (previewing.value = doc),
      },
    ]
    if (permissions.value.documents) {
      actions.push(
        {
          id: 'edit',
          label: 'Edit',
          onClick: () => openEditor(doc.kind, doc),
        },
        {
          id: 'delete',
          label: 'Delete',
          danger: true,
          onClick: () => {
            deleting.value = doc
          },
        }
      )
    }
    return actions
  }

  const primary = computed((): AdminAction[] =>
    permissions.value.documents
      ? [
          {
            id: 'new-html',
            label: 'New template',
            onClick: () => openEditor('html', null),
          },
        ]
      : []
  )

  const more = computed((): AdminAction[] => [
    { id: 'refresh', label: 'Refresh', onClick: () => load() },
    ...(permissions.value.documents
      ? [
          {
            id: 'upload-pdf',
            label: 'Upload PDF',
            onClick: () => openEditor('pdf', null),
          },
          {
            id: 'reset',
            label: 'Restore default templates',
            onClick: async () => {
              try {
                const result = resolveApiHandleData<{ restored: number }>(await apiRequest<{ restored: number }>(
                  '/api/admin/crm/documents/reset',
                  'POST',
                  {}
                ))
                flashToast(`Restored ${result?.restored ?? 0} templates.`, 'success')
                await load()
              } catch (e) {
                flashToast(typeof e === 'string' ? e : (e instanceof Error && e.message ? e.message : "Couldn't restore templates."), 'error')
              }
            },
          },
        ]
      : []),
  ])

  onMounted(() => {
    void ensureSummary()
    void ensureLeads()
    void load()
  })

  return {
    leads,
    loading,
    error,
    search,
    kind,
    locale,
    editorOpen,
    editorKind,
    editing,
    previewing,
    deleting,
    rows,
    onSaved,
    onDelete,
    rowActions,
    primary,
    more,
  }
}
