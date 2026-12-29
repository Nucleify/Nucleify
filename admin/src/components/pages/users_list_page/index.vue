<template>
  <div>
    <AdminPageHeader
      title="Users"
      description="Profiles linked to Supabase Auth."
      :primary="primary"
      :more="more"
    />

    <p v-if="error" class="admin-form-error">{{ error }}</p>

    <nui-dialog
      v-if="showCreate"
      visible
      header="Invite / create user"
      dismissable-mask
      @hide="showCreate = false"
    >
      <form
        id="admin-user-create"
        class="admin-form"
        novalidate
        @submit.prevent="onCreate"
        @keydown.enter.prevent="onCreate"
      >
        <FieldText
          label="Email"
          placeholder="user@example.com"
          :model-value="newEmail"
          @update:model-value="newEmail = $event"
        />
        <FieldText
          label="Password"
          type="password"
          placeholder="min 8 chars"
          :model-value="newPassword"
          @update:model-value="newPassword = $event"
        />
        <FieldText
          label="Display name"
          placeholder="Name"
          :model-value="newName"
          @update:model-value="newName = $event"
        />
      </form>
      <div slot="footer" class="admin-actions">
        <nui-button
          type="button"
          variant="outlined"
          label="Cancel"
          @click="showCreate = false"
        />
        <nui-button
          type="button"
          variant="filled"
          :label="creating ? 'Creating…' : 'Create'"
          :disabled.prop="creating"
          @click="onCreate"
        />
      </div>
    </nui-dialog>

    <CollectionList
      :loading="loading"
      :columns="columns"
      :rows="listRows"
      :link-for-row="linkForRow"
      :row-actions-for="rowActions"
      searchable
      :per-page="10"
      storage-key="users"
      empty-label="No users yet."
      @search="onSearch"
    />
  </div>
</template>

<script setup lang="ts">
import { USERS_LIST_COLUMNS as columns } from './constants'
import { useUsersListPage } from './use_users_list_page'

const {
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
} = useUsersListPage()
</script>
