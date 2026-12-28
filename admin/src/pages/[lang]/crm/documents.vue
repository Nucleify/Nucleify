<template>
  <div class="crm-page">
    <AdminPageHeader
      title="Documents"
      description="HTML templates with {{ placeholders }} for replies and estimates, plus static PDFs."
      :primary="primary"
      :more="more"
    />

    <div class="crm-toolbar">
      <FieldText
        v-model="search"
        class="crm-toolbar-search"
        placeholder="Search title, file or placeholder…"
        dense
      />
      <FieldSelect v-model="kind" :options="kindOptions" />
      <FieldSelect v-model="locale" :options="localeOptions" />
    </div>

    <p v-if="error" class="admin-form-error">{{ error }}</p>
    <CollectionList
      :loading="loading"
      :columns="columns"
      :rows="rows"
      :row-actions-for="rowActions"
      storage-key="crm-documents"
      empty-label="No documents."
    />

    <CrmDocumentEditor
      :open="editorOpen"
      :kind="editorKind"
      :document="editing"
      @close="editorOpen = false"
      @saved="onSaved"
    />
    <CrmDocumentPreview
      :document="previewing"
      :leads="leads"
      @close="previewing = null"
    />
    <AdminConfirmDialog
      :open="Boolean(deleting)"
      title="Delete document"
      :message="`Delete “${deleting?.title}”? This cannot be undone.`"
      confirm-label="Delete"
      @confirm="onDelete"
      @cancel="deleting = null"
    />
  </div>
</template>

<script setup lang="ts">
import type { AdminAction } from '@admin'
import {
  adminApiGet,
  adminApiSend,
  useAdminToast,
  useCrmLeads,
  useCrmSummary,
} from '@admin'
import {
  type CrmDocumentKind,
  filterCrmDocuments,
  getCrmDocumentLocale,
  type NucCrmDocumentInterface,
} from 'nuc_crm'

useHead({ title: 'CRM · Documents' })

const toast = useAdminToast()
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

const kindOptions = [
  { label: 'All types', value: 'all' },
  { label: 'HTML templates', value: 'html' },
  { label: 'PDF files', value: 'pdf' },
]
const localeOptions = [
  { label: 'All languages', value: 'all' },
  { label: 'English', value: 'en' },
  { label: 'Polski', value: 'pl' },
]

const columns = [
  { key: 'title', label: 'Title' },
  { key: 'kind', label: 'Type', badge: true },
  { key: 'locale', label: 'Lang', muted: true },
  { key: 'placeholdersLabel', label: 'Placeholders', muted: true },
  { key: 'updated', label: 'Updated', muted: true },
]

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
      (await adminApiGet<NucCrmDocumentInterface[]>(
        '/api/admin/crm/documents'
      )) ?? []
  } catch (e) {
    error.value = e instanceof Error ? e.message : 'Failed to load documents'
  } finally {
    loading.value = false
  }
}

function openEditor(nextKind: CrmDocumentKind, doc: NucCrmDocumentInterface | null) {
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
    const result = await adminApiSend<{ url?: string }>(
      `/api/admin/crm/documents/${doc.id}/preview`,
      'POST',
      {}
    )
    if (result?.url) window.open(result.url, '_blank', 'noopener')
  } catch (e) {
    toast.error(e, "Couldn't open the PDF.")
  }
}

async function onDelete() {
  const doc = deleting.value
  deleting.value = null
  if (!doc) return
  try {
    await adminApiSend(`/api/admin/crm/documents/${doc.id}`, 'DELETE')
    documents.value = documents.value.filter((row) => row.id !== doc.id)
    toast.success('Document deleted.')
  } catch (e) {
    toast.error(e, "Couldn't delete the document.")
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
              const result = await adminApiSend<{ restored: number }>(
                '/api/admin/crm/documents/reset',
                'POST',
                {}
              )
              toast.success(`Restored ${result?.restored ?? 0} templates.`)
              await load()
            } catch (e) {
              toast.error(e, "Couldn't restore templates.")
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
</script>
