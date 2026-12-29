import { navigateTo, useHead, useRoute } from '#imports'
import { computed, onMounted, ref } from 'vue'
import { useAuth } from '../../../composables/use_auth'
import { REMEMBER_EMAIL_KEY } from './constants'

import { flashToast } from '@shared_modules'

export function useLoginPage() {
  useHead({ title: 'Sign in' })

  const route = useRoute()
  const auth = useAuth()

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
      flashToast(error.value, 'error')
      return
    }
    if (!password.value) {
      error.value = 'Enter your password.'
      flashToast(error.value, 'error')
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
      flashToast(typeof e === 'string' ? e : (e instanceof Error && e.message ? e.message : "Couldn't sign in. Check your email and password."), 'error')
    } finally {
      loading.value = false
    }
  }

  return { email, password, remember, error, loading, onSubmit }
}
