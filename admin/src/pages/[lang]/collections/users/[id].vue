<template>
  <div>
    <div class="admin-page-header">
      <div>
        <h1>{{ user?.email || 'User' }}</h1>
        <p class="admin-muted" style="font-family: var(--admin-mono); font-size: 0.75rem">
          {{ id }}
        </p>
      </div>
      <NuxtLink :to="`/${lang}/collections/users`" class="admin-muted">← Users</NuxtLink>
    </div>

    <p v-if="error" class="admin-form__error">{{ error }}</p>
    <AdminFormSkeleton v-if="loading" :field-count="5" />

    <form v-else-if="user" class="admin-form" style="max-width: 32rem" @submit.prevent="onSave">
      <FieldText
        label="Display name"
        :model-value="displayName"
        @update:model-value="displayName = $event"
      />
      <FieldText
        label="Email (display)"
        type="email"
        :model-value="email"
        @update:model-value="email = $event"
      />
      <FieldText
        label="Locale"
        :model-value="locale"
        @update:model-value="locale = $event"
      />
      <FieldSelect
        :model-value="status"
        label="Status"
        :options="statusOptions"
        @update:model-value="status = $event"
      />
      <FieldShell label="Roles">
        <FieldCheckbox
          v-for="role in availableRoles"
          :key="role.id"
          :label="`${role.name} (${role.slug})`"
          :checked="selectedRoles.includes(role.slug)"
          @update:checked="toggleRole(role.slug, $event)"
        />
      </FieldShell>
      <nui-button
        type="button"
        variant="filled"
        :label="saving ? 'Saving…' : 'Save'"
        :disabled.prop="saving"
        @click="onSave"
      />
    </form>
  </div>
</template>

<script setup lang="ts">
import { adminApiGet, adminApiSend, useAdminToast } from '@admin'

useHead({ title: 'User' })

const toast = useAdminToast()

type RoleOpt = { id: string; slug: string; name: string }
type UserDetail = {
  id: string
  email: string | null
  display_name: string
  locale: string
  status: string
  role_slugs: string[]
  available_roles: RoleOpt[]
}

type FieldHost = { value: string }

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

const statusOptions = [
  { label: 'active', value: 'active' },
  { label: 'disabled', value: 'disabled' },
]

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
    const data = await adminApiGet<UserDetail>(`/api/admin/users/${id.value}`)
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
</script>
