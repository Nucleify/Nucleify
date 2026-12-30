import type { Action } from '@admin'
import {
  apiRequest,
  flashToast,
  getSupabaseClient,
  localStorageGetItem,
  localStorageSetItem,
  resolveApiHandleData,
  setupNui,
} from '@shared_modules'
import { useHead } from '#imports'
import { eclipse } from 'nucleify-ui/themes/eclipse'
import { computed, onMounted, ref } from 'vue'
import type { Me } from './types'

export function useSettingsPage() {
  useHead({ title: 'Settings' })

  const me = ref<Me | null>(null)
  const loading = ref(true)
  const saving = ref(false)
  const changingPw = ref(false)
  const error = ref('')
  const theme = ref<'dark' | 'light'>('dark')
  const density = ref('compact')

  const displayName = ref('')
  const locale = ref('en')
  const newPassword = ref('')

  const primary = computed((): Action[] => [
    {
      id: 'save',
      label: saving.value ? 'Saving…' : 'Save profile',
      disabled: saving.value,
      onClick: () => onSaveProfile(),
    },
  ])

  const more = computed((): Action[] => [
    {
      id: 'reset',
      label: 'Reset form',
      onClick: () => {
        displayName.value = me.value?.display_name || ''
        locale.value = me.value?.locale || 'en'
        flashToast('Form reset.', 'info')
      },
    },
    {
      id: 'session',
      label: 'Session info',
      onClick: () => {
        flashToast(me.value?.email || 'Signed in', 'info')
      },
    },
    {
      id: 'density',
      label: 'Toggle density',
      onClick: () =>
        applyDensity(density.value === 'compact' ? 'comfortable' : 'compact'),
    },
  ])

  async function load() {
    loading.value = true
    error.value = ''
    try {
      me.value = resolveApiHandleData<Me>(await apiRequest<Me>('/api/admin/me'))
      displayName.value = me.value?.display_name || ''
      locale.value = me.value?.locale || 'en'
      theme.value = document.documentElement.classList.contains('p-dark')
        ? 'dark'
        : 'light'
    } catch (e) {
      error.value = e instanceof Error ? e.message : 'Failed to load settings'
      flashToast(typeof e === 'string' ? e : (e instanceof Error && e.message ? e.message : "Couldn't load settings. Try refreshing."), 'error')
    } finally {
      loading.value = false
    }
  }

  async function onSaveProfile() {
    saving.value = true
    error.value = ''
    try {
      me.value = resolveApiHandleData<Me>(await apiRequest<Me>('/api/admin/me', 'PATCH', {
        display_name: displayName.value,
        locale: locale.value || 'en',
      }))
      flashToast('Profile saved.', 'success')
    } catch (e) {
      error.value = e instanceof Error ? e.message : 'Save failed'
      flashToast(typeof e === 'string' ? e : (e instanceof Error && e.message ? e.message : "Couldn't save profile. Try again."), 'error')
    } finally {
      saving.value = false
    }
  }

  async function onChangePassword() {
    changingPw.value = true
    error.value = ''
    const password = newPassword.value
    if (password.length < 8) {
      error.value = 'Password must be at least 8 characters.'
      flashToast(error.value, 'error')
      changingPw.value = false
      return
    }
    try {
      const { error: authError } = await getSupabaseClient().auth.updateUser({
        password,
      })
      if (authError) throw authError
      flashToast('Password updated.', 'success')
      newPassword.value = ''
    } catch (e) {
      error.value = e instanceof Error ? e.message : 'Password update failed'
      flashToast(typeof e === 'string' ? e : (e instanceof Error && e.message ? e.message : "Couldn't update password. Try again."), 'error')
    } finally {
      changingPw.value = false
    }
  }

  function applyTheme(mode: string) {
    const next = mode === 'light' ? 'light' : 'dark'
    theme.value = next
    setupNui({ preset: eclipse, mode: next })
    try {
      localStorageSetItem('admin-theme', next)
    } catch {
      /* ignore */
    }
  }

  function applyDensity(mode: string) {
    density.value = mode === 'comfortable' ? 'comfortable' : 'compact'
    document.documentElement.dataset.adminDensity = density.value
    try {
      localStorageSetItem('admin-density', density.value)
    } catch {
      /* ignore */
    }
    flashToast(`Density: ${density.value}`, 'info')
  }

  onMounted(() => {
    try {
      const stored = localStorageGetItem('admin-theme')
      if (stored === 'light' || stored === 'dark') applyTheme(stored)
      const dens = localStorageGetItem('admin-density')
      if (dens === 'compact' || dens === 'comfortable') applyDensity(dens)
    } catch {
      /* ignore */
    }
    void load()
  })

  return {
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
  }
}
