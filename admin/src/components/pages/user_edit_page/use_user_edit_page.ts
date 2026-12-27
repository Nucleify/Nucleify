import { adminApiGet, adminApiSend, useAdminToast } from '@admin'
import { useHead, useRoute } from '#imports'
import { computed, onMounted, ref } from 'vue'
import type { RoleOpt, UserDetail } from './types'

export function useUserEditPage() {
  useHead({ title: 'User' })

  const toast = useAdminToast()

  const route = useRoute()
  const lang = computed(() => String(route.params.lang || 'en'))
  const id = computed(() => String(route.params.id || ''))

  const user = ref<UserDetail | null>(null)
  const availableRoles = ref<RoleOpt[]>([])
  const selectedRoles = ref<string[]>([])
  const status = ref('active')
  const displayName = ref('')
  const email = ref('')
  const locale = ref('en')
  const loading = ref(true)
  const saving = ref(false)
  const error = ref('')

  function toggleRole(slug: string, checked: boolean) {
    const set = new Set(selectedRoles.value)
    if (checked) set.add(slug)
    else set.delete(slug)
    selectedRoles.value = [...set]
  }

  async function load() {
    loading.value = true
    error.value = ''
    try {
      const data = await adminApiGet<UserDetail>(
        `/api/admin/users/${id.value}`
      )
      user.value = data
      availableRoles.value = data.available_roles ?? []
      selectedRoles.value = [...(data.role_slugs ?? [])]
      status.value = data.status || 'active'
      displayName.value = data.display_name || ''
      email.value = data.email || ''
      locale.value = data.locale || 'en'
    } catch (e) {
      error.value = e instanceof Error ? e.message : 'Failed to load user'
      toast.error(e, "Couldn't load this user. Try refreshing.")
    } finally {
      loading.value = false
    }
  }

  async function onSave() {
    saving.value = true
    error.value = ''
    try {
      await adminApiSend(`/api/admin/users/${id.value}`, 'PATCH', {
        display_name: displayName.value || user.value?.display_name,
        email: email.value || user.value?.email,
        locale: locale.value || user.value?.locale || 'en',
        status: status.value,
        role_slugs: selectedRoles.value,
      })
      toast.success('User saved.')
      await load()
    } catch (e) {
      error.value = e instanceof Error ? e.message : 'Save failed'
      toast.error(e, "Couldn't save. Check the fields and try again.")
    } finally {
      saving.value = false
    }
  }

  onMounted(() => {
    void load()
  })

  return {
    lang,
    id,
    user,
    availableRoles,
    selectedRoles,
    status,
    displayName,
    email,
    locale,
    loading,
    saving,
    error,
    toggleRole,
    onSave,
  }
}
