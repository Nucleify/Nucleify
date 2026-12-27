import type { AdminAction } from '@admin'
import { adminApiGet, adminApiSend, useAdminToast } from '@admin'
import { getSupabaseClient } from '@shared_modules'
import { useHead } from '#imports'
import { setupNui } from 'nuc_ui'
import { computed, onMounted, ref } from 'vue'
import type { Me } from './types'

export function useSettingsPage() {
  useHead({ title: 'Settings' })

  const toast = useAdminToast()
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

  const primary = computed((): AdminAction[] => [
    {
      id: 'save',
      label: saving.value ? 'Saving…' : 'Save profile',
      disabled: saving.value,
      onClick: () => onSaveProfile(),
    },
  ])

  const more = computed((): AdminAction[] => [
    {
      id: 'reset',
      label: 'Reset form',
      onClick: () => {
        displayName.value = me.value?.display_name || ''
        locale.value = me.value?.locale || 'en'
        toast.info('Form reset.')
      },
    },
    {
      id: 'session',
      label: 'Session info',
      onClick: () => {
        toast.info(me.value?.email || 'Signed in')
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
      me.value = await adminApiGet<Me>('/api/admin/me')
      displayName.value = me.value?.display_name || ''
      locale.value = me.value?.locale || 'en'
      theme.value = document.documentElement.classList.contains('p-dark')
        ? 'dark'
        : 'light'
    } catch (e) {
      error.value = e instanceof Error ? e.message : 'Failed to load settings'
      toast.error(e, "Couldn't load settings. Try refreshing.")
    } finally {
      loading.value = false
    }
  }

  async function onSaveProfile() {
    saving.value = true
    error.value = ''
    try {
      me.value = await adminApiSend<Me>('/api/admin/me', 'PATCH', {
        display_name: displayName.value,
        locale: locale.value || 'en',
      })
      toast.success('Profile saved.')
    } catch (e) {
      error.value = e instanceof Error ? e.message : 'Save failed'
      toast.error(e, "Couldn't save profile. Try again.")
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
      toast.error(error.value)
      changingPw.value = false
      return
    }
    try {
      const { error: authError } = await getSupabaseClient().auth.updateUser({
        password,
      })
      if (authError) throw authError
      toast.success('Password updated.')
      newPassword.value = ''
    } catch (e) {
      error.value = e instanceof Error ? e.message : 'Password update failed'
      toast.error(e, "Couldn't update password. Try again.")
    } finally {
      changingPw.value = false
    }
  }

  function applyTheme(mode: string) {
    const next = mode === 'light' ? 'light' : 'dark'
    theme.value = next
    setupNui({ palette: 'nuxt', mode: next })
    try {
      localStorage.setItem('admin-theme', next)
    } catch {
      /* ignore */
    }
  }

  function applyDensity(mode: string) {
    density.value = mode === 'comfortable' ? 'comfortable' : 'compact'
    document.documentElement.dataset.adminDensity = density.value
    try {
      localStorage.setItem('admin-density', density.value)
    } catch {
      /* ignore */
    }
    toast.info(`Density: ${density.value}`)
  }

  onMounted(() => {
    try {
      const stored = localStorage.getItem('admin-theme')
      if (stored === 'light' || stored === 'dark') applyTheme(stored)
      const dens = localStorage.getItem('admin-density')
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
