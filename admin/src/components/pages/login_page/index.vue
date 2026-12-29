<template>
  <div class="admin-login">
    <div class="admin-login-card">
      <h1 class="admin-login-brand">Nucleify</h1>
      <p class="admin-login-sub">Sign in to the admin panel</p>
      <form class="admin-form" novalidate @submit.prevent="onSubmit">
        <FieldText
          :model-value="email"
          label="Email"
          autocomplete="username"
          placeholder="you@example.com"
          @update:model-value="email = $event"
        />
        <FieldText
          :model-value="password"
          label="Password"
          type="password"
          autocomplete="current-password"
          placeholder="••••••••"
          @update:model-value="password = $event"
        />
        <FieldCheckbox
          label="Remember user"
          :checked="remember"
          @update:checked="remember = $event"
        />
        <p v-if="error" class="admin-form-error">{{ error }}</p>
        <nui-button
          type="button"
          variant="filled"
          fluid
          :label="loading ? 'Signing in…' : 'Sign in'"
          :disabled.prop="loading"
          @click="onSubmit"
        />
      </form>
    </div>
  </div>
</template>

<script setup lang="ts">
import { useLoginPage } from './use_login_page'

const { email, password, remember, error, loading, onSubmit } = useLoginPage()
</script>

<style lang="scss" src="./_index.scss" />
