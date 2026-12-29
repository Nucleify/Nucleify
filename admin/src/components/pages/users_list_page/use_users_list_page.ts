import type { AdminAction } from '@admin'
import { navigateTo, useHead, useRoute } from '#imports'
import { computed, onMounted, ref } from 'vue'
import type { UserRow } from './types'

import { apiRequest, flashToast, resolveApiHandleData } from '@shared_modules'

export function useUsersListPage() {
  useHead({ title: 'Users' })

  const route = useRoute()
  const lang = computed(() => String(route.params.lang || 'en'))

  const users = ref<UserRow[]>([])
  const loading = ref(true)
  const creating = ref(false)
  const showCreate = ref(false)
  const error = ref('')
  const searchTerm = ref('')
  const newEmail = ref('')
  const newPassword = ref('')
  const newName = ref('')

  const listRows = computed(() =>
    users.value.map((user) => ({
      ...user,
      email: user.email || user.id,
      roles: (user.role_slugs || []).join(', ') || '—',
    }))
  )

  const primary = computed((): AdminAction[] => [
    {
      id: 'create',
      label: 'Invite user',
      onClick: () => {
        showCreate.value = true
      },
    },
  ])

  const more = computed((): AdminAction[] => [
    { id: 'refresh', label: 'Refresh', onClick: () => load() },
    {
      id: 'export',
      label: 'Export JSON',
      onClick: () => {
        const blob = new Blob([JSON.stringify(users.value, null, 2)], {
          type: 'application/json',
        })
        const url = URL.createObjectURL(blob)
        const a = document.createElement('a')
        a.href = url
        a.download = 'users.json'
        a.click()
        URL.revokeObjectURL(url)
      },
    },
  ])

  function linkForRow(row: Record<string, unknown>): string {
    return `/${lang.value}/collections/users/${row.id}`
  }

  function rowActions(row: Record<string, unknown>): AdminAction[] {
    return [
      {
        id: 'edit',
        label: 'Edit',
        onClick: async () => {
          await navigateTo(`/${lang.value}/collections/users/${row.id}`)
        },
      },
    ]
  }

  let searchTimer: ReturnType<typeof setTimeout> | null = null
  function onSearch(value: string) {
    searchTerm.value = value
    if (searchTimer) clearTimeout(searchTimer)
    searchTimer = setTimeout(() => void load(), 300)
  }

  async function load() {
    loading.value = true
    error.value = ''
    try {
      const search = searchTerm.value
      const path = search
        ? `/api/admin/users?search=${encodeURIComponent(search)}`
        : '/api/admin/users'
      users.value = (resolveApiHandleData<UserRow[]>(await apiRequest<UserRow[]>(path))) ?? []
    } catch (e) {
      error.value = e instanceof Error ? e.message : 'Failed to load users'
      flashToast(typeof e === 'string' ? e : (e instanceof Error && e.message ? e.message : "Couldn't load users. Try refreshing."), 'error')
    } finally {
      loading.value = false
    }
  }

  async function onCreate() {
    error.value = ''
    const email = newEmail.value.trim()
    const password = newPassword.value
    if (!email) {
      error.value = 'Enter an email address.'
      flashToast(error.value, 'error')
      return
    }
    if (!email.includes('@')) {
      error.value = 'Enter a valid email address.'
      flashToast(error.value, 'error')
      return
    }
    if (password.length < 8) {
      error.value = 'Password must be at least 8 characters.'
      flashToast(error.value, 'error')
      return
    }
    creating.value = true
    try {
      resolveApiHandleData(await apiRequest('/api/admin/users', 'POST', {
        email,
        password,
        display_name: newName.value.trim(),
      }))
      showCreate.value = false
      newEmail.value = ''
      newPassword.value = ''
      newName.value = ''
      flashToast('User created.', 'success')
      await load()
    } catch (e) {
      error.value = e instanceof Error ? e.message : 'Create failed'
      flashToast(typeof e === 'string' ? e : (e instanceof Error && e.message ? e.message : "Couldn't create user. Check the details and try again."), 'error')
    } finally {
      creating.value = false
    }
  }

  onMounted(() => {
    void load()
  })

  return {
    lang,
    users,
    loading,
    creating,
    showCreate,
    error,
    newEmail,
    newPassword,
    newName,
    listRows,
    primary,
    more,
    linkForRow,
    rowActions,
    onSearch,
    onCreate,
  }
}
