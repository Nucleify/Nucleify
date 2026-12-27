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

    <p v-if="error" class="admin-form-error">{{ error }}</p>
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
import { USER_STATUS_OPTIONS as statusOptions } from './constants'
import { useUserEditPage } from './use_user_edit_page'

const {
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
} = useUserEditPage()
</script>
