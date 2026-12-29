<template>
  <div>
    <AdminPageHeader
      title="Settings"
      description="Your profile, password, and theme preference."
      :primary="primary"
      :more="more"
    />

    <p v-if="error" class="admin-form-error">{{ error }}</p>

    <div class="admin-settings-grid" :aria-busy="loading ? 'true' : undefined">
      <AdminPanel title="Profile">
        <AdminFormSkeleton
          v-if="loading"
          :field-count="3"
          max-width="none"
          :submit="false"
        />
        <form v-else class="admin-form" @submit.prevent="onSaveProfile">
          <FieldShell label="Email">
            <p style="margin: 0">{{ me?.email || '—' }}</p>
          </FieldShell>
          <FieldText
            label="Display name"
            :model-value="displayName"
            @update:model-value="displayName = $event"
          />
          <FieldText
            label="Locale"
            placeholder="en"
            :model-value="locale"
            @update:model-value="locale = $event"
          />
        </form>
      </AdminPanel>

      <AdminPanel title="Security">
        <AdminFormSkeleton
          v-if="loading"
          :field-count="1"
          max-width="none"
          submit-width="8.5rem"
        />
        <form v-else class="admin-form" @submit.prevent="onChangePassword">
          <FieldText
            label="New password"
            type="password"
            autocomplete="new-password"
            :model-value="newPassword"
            @update:model-value="newPassword = $event"
          />
          <nui-button
            type="button"
            variant="outlined"
            :label="changingPw ? 'Updating…' : 'Update password'"
            :disabled.prop="changingPw"
            @click="onChangePassword"
          />
        </form>
      </AdminPanel>

      <AdminPanel title="Preferences">
        <AdminFormSkeleton
          v-if="loading"
          :field-count="2"
          max-width="none"
          :submit="false"
        />
        <template v-else>
          <FieldSelect
            :model-value="theme"
            label="Theme"
            :options="themeOptions"
            @update:model-value="applyTheme"
          />
          <FieldSelect
            :model-value="density"
            label="Density"
            :options="densityOptions"
            @update:model-value="applyDensity"
          />
        </template>
      </AdminPanel>
    </div>
  </div>
</template>

<script setup lang="ts">
import {
  DENSITY_OPTIONS as densityOptions,
  THEME_OPTIONS as themeOptions,
} from './constants'
import { useSettingsPage } from './use_settings_page'

const {
  me,
  loading,
  saving,
  changingPw,
  error,
  theme,
  density,
  displayName,
  locale,
  newPassword,
  primary,
  more,
  onSaveProfile,
  onChangePassword,
  applyTheme,
  applyDensity,
} = useSettingsPage()
</script>

<style lang="scss" src="./_index.scss" />
