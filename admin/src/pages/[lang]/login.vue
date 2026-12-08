<template>
  <div class="admin-login">
    <div class="admin-login__card">
      <h1 class="admin-login__brand">Nucleify</h1>
      <p class="admin-login__sub">Sign in to the admin panel</p>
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
        <p v-if="error" class="admin-form__error">{{ error }}</p>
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
import { useAdminToast } from '@admin'

definePageMeta({ layout: 'blank' })

useHead({ title: 'Sign in' })

const REMEMBER_EMAIL_KEY = 'nucleify-admin-remember-email'

const route = useRoute()
const auth = useAdminAuth()
const toast = useAdminToast()

const email = ref('')
const password = ref('')
const remember = ref(false)
const error = ref('')
const loading = ref(false)

const lang = computed(() => {
  const param = route.params.lang
  return typeof param === 'string' ? param : auth.DEFAULT_LANG
})

onMounted(() => {
  if (typeof localStorage === 'undefined') return
  const saved = localStorage.getItem(REMEMBER_EMAIL_KEY)
  if (!saved) return
  email.value = saved
  remember.value = true
})

async function onSubmit() {
  if (loading.value) return
  error.value = ''
  const nextEmail = email.value.trim()
  if (!nextEmail) {
    error.value = 'Enter your email.'
    toast.error(error.value)
    return
  }
  if (!password.value) {
    error.value = 'Enter your password.'
    toast.error(error.value)
    return
  }
  loading.value = true
  try {
    await auth.signIn(nextEmail, password.value)
    if (typeof localStorage !== 'undefined') {
      if (remember.value) {
        localStorage.setItem(REMEMBER_EMAIL_KEY, nextEmail)
      } else {
        localStorage.removeItem(REMEMBER_EMAIL_KEY)
      }
    }
    await navigateTo(auth.homePath(lang.value))
  } catch (e) {
    error.value = e instanceof Error ? e.message : 'Sign-in failed'
    toast.error(e, "Couldn't sign in. Check your email and password.")
  } finally {
    loading.value = false
  }
}
</script>

<style lang="scss">
.admin-login {
  min-height: 100vh;
  display: grid;
  place-items: center;
  padding: 1.5rem;
  background: var(--admin-bg);
}
.admin-login nui-button[fluid] {
  width: 100%;
}
.admin-login__card {
  width: min(100%, 24rem);
  padding: 2rem 1.75rem;
  background: var(--admin-surface);
  border: 1px solid var(--admin-border);
  border-radius: var(--admin-radius);
}
.admin-login__brand {
  margin: 0 0 0.35rem;
  font-size: 1.25rem;
  font-weight: 600;
}
.admin-login__sub {
  margin: 0 0 1.5rem;
  color: var(--admin-muted);
  font-size: 0.875rem;
}
</style>
