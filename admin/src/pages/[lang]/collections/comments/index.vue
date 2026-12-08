<template>
  <div>
    <AdminPageHeader
      title="Comments"
      description="Moderate blog comments."
      :primary="primary"
      :more="more"
    />
    <div class="admin-filter-chips" role="group" aria-label="Filter comments">
      <button
        v-for="chip in statusFilters"
        :key="chip.value"
        type="button"
        class="admin-filter-chip"
        :class="{ 'is-active': status === chip.value }"
        @click="setStatus(chip.value)"
      >
        <nui-icon :icon="chip.icon" width="1.05em" height="1.05em" />
        <span>{{ chip.label }}</span>
      </button>
    </div>
    <p v-if="error" class="admin-form__error">{{ error }}</p>
    <CollectionList
      :loading="loading"
      :columns="columns"
      :rows="rows"
      :row-actions-for="rowActions"
      searchable
      storage-key="comments"
      empty-label="No comments yet."
    />
  </div>
</template>

<script setup lang="ts">
import type { AdminAction } from '@admin'
import { adminApiGet, adminApiSend } from '@admin'
import { useAdminToast } from '@admin'

useHead({ title: 'Comments' })

const toast = useAdminToast()
const rows = ref<Record<string, unknown>[]>([])
const loading = ref(true)
const error = ref('')
const status = ref('pending')

const statusFilters = [
  { label: 'Pending', value: 'pending', icon: 'mdi:clock-outline' },
  { label: 'Approved', value: 'approved', icon: 'mdi:check-circle-outline' },
  { label: 'Spam', value: 'spam', icon: 'mdi:alert-octagon-outline' },
  { label: 'All', value: 'all', icon: 'mdi:forum-outline' },
]

const columns = [
  { key: 'author_name', label: 'Author' },
  { key: 'author_email', label: 'Email', muted: true },
  { key: 'body', label: 'Body', muted: true },
  { key: 'status', label: 'Status', badge: true },
  { key: 'created_at', label: 'When', muted: true },
]

const primary = computed((): AdminAction[] => [
  {
    id: 'approve-all',
    label: 'Approve visible',
    disabled: !rows.value.length,
    onClick: async () => {
      try {
        for (const row of rows.value) {
          await setStatusRow(String(row.id), 'approved')
        }
        toast.success('Approved visible comments.')
      } catch (e) {
        toast.error(e, "Couldn't approve comments. Try again.")
      }
    },
  },
])

const more = computed((): AdminAction[] => [
  { id: 'refresh', label: 'Refresh', onClick: () => load() },
  {
    id: 'spam-all',
    label: 'Mark visible as spam',
    danger: true,
    onClick: async () => {
      try {
        for (const row of rows.value) {
          await setStatusRow(String(row.id), 'spam')
        }
        toast.success('Marked visible comments as spam.')
      } catch (e) {
        toast.error(e, "Couldn't update comments. Try again.")
      }
    },
  },
])

function setStatus(value: string) {
  status.value = value
  void load()
}

async function load() {
  loading.value = true
  error.value = ''
  try {
    const qs =
      status.value === 'all' ? '' : `?status=${encodeURIComponent(status.value)}`
    const data =
      (await adminApiGet<Record<string, unknown>[]>(
        `/api/admin/comments${qs}`
      )) ?? []
    rows.value = data.map((row) => ({
      ...row,
      body: String(row.body || '').slice(0, 100),
      created_at: row.created_at
        ? new Date(String(row.created_at)).toLocaleString()
        : '—',
    }))
  } catch (e) {
    error.value = e instanceof Error ? e.message : 'Failed to load comments'
    toast.error(e, "Couldn't load comments. Try refreshing.")
  } finally {
    loading.value = false
  }
}

async function setStatusRow(id: string, next: string) {
  await adminApiSend(`/api/admin/comments/${id}`, 'PATCH', { status: next })
}

function rowActions(row: Record<string, unknown>): AdminAction[] {
  const id = String(row.id)
  return [
    {
      id: 'approve',
      label: 'Approve',
      onClick: async () => {
        try {
          await setStatusRow(id, 'approved')
          toast.success('Comment approved.')
          await load()
        } catch (e) {
          toast.error(e, "Couldn't approve comment. Try again.")
        }
      },
    },
    {
      id: 'spam',
      label: 'Spam',
      danger: true,
      onClick: async () => {
        try {
          await setStatusRow(id, 'spam')
          toast.success('Marked as spam.')
          await load()
        } catch (e) {
          toast.error(e, "Couldn't update comment. Try again.")
        }
      },
    },
    {
      id: 'archive',
      label: 'Archive',
      onClick: async () => {
        try {
          await setStatusRow(id, 'archived')
          toast.success('Comment archived.')
          await load()
        } catch (e) {
          toast.error(e, "Couldn't archive comment. Try again.")
        }
      },
    },
  ]
}

onMounted(() => {
  void load()
})
</script>
