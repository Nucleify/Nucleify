import { getAdminConfig } from '@shared_modules'

type ToastTone = 'success' | 'error' | 'info'

type NuiToastSeverity = 'success' | 'info' | 'warn' | 'error'

function toastDurationMs() {
  return getAdminConfig().toast?.durationMs ?? 4000
}

function toSeverity(tone: ToastTone): NuiToastSeverity {
  return tone
}

/** Map raw API / exception text to a short, human admin toast. */
export function humanizeAdminError(
  raw: unknown,
  fallback = 'Something went wrong. Try again.'
): string {
  const msg = (
    raw instanceof Error
      ? raw.message
      : typeof raw === 'string'
        ? raw
        : ''
  ).trim()
  if (!msg) return fallback

  const lower = msg.toLowerCase()

  if (
    lower.includes('invalid login') ||
    lower.includes('invalid credentials') ||
    lower.includes('invalid email or password') ||
    lower.includes('email not confirmed')
  ) {
    return 'Email or password is incorrect.'
  }
  if (
    lower.includes('modified by someone else') ||
    lower.includes('conflict')
  ) {
    return 'Someone else changed this. Reload and try again.'
  }
  if (
    lower.includes('failed to fetch') ||
    lower.includes('networkerror') ||
    lower.includes('network request failed') ||
    lower.includes('load failed')
  ) {
    return 'Connection problem. Check your network and try again.'
  }
  if (
    lower.includes('unauthorized') ||
    lower.includes('not authenticated') ||
    /\b401\b/.test(lower)
  ) {
    return 'Please sign in again.'
  }
  if (
    lower.includes('forbidden') ||
    lower.includes('permission') ||
    /\b403\b/.test(lower)
  ) {
    return "You don't have permission for that."
  }
  if (lower.includes('not found') || /\b404\b/.test(lower)) {
    return "That item wasn't found."
  }
  if (
    lower.includes('already exists') ||
    lower.includes('duplicate') ||
    lower.includes('unique constraint')
  ) {
    return 'That already exists. Try a different value.'
  }
  if (lower.startsWith('failed to load')) {
    return "Couldn't load that. Try refreshing."
  }
  if (lower === 'save failed' || lower.startsWith('save failed')) {
    return "Couldn't save. Check the fields and try again."
  }
  if (lower === 'create failed' || lower.startsWith('create failed')) {
    return "Couldn't create. Check the fields and try again."
  }
  if (lower === 'delete failed' || lower.startsWith('delete failed')) {
    return "Couldn't delete. Try again."
  }
  if (lower === 'upload failed' || lower.startsWith('upload failed')) {
    return "Couldn't upload. Check the file and try again."
  }
  if (lower.includes('sign-in failed') || lower.includes('signin failed')) {
    return "Couldn't sign in. Check your email and password."
  }
  if (lower.includes('password must be at least')) {
    return 'Password must be at least 8 characters.'
  }

  // Keep short, already-human copy; polish trailing period.
  if (
    msg.length < 140 &&
    !msg.includes('{') &&
    !msg.includes('\n') &&
    !/^error[:\s]/i.test(msg)
  ) {
    return /[.!?]$/.test(msg) ? msg : `${msg}.`
  }

  return fallback
}

function push(message: string, tone: ToastTone = 'info') {
  if (!import.meta.client) return
  window.dispatchEvent(
    new CustomEvent('nui-toast-add', {
      detail: {
        severity: toSeverity(tone),
        summary: message,
        life: toastDurationMs(),
      },
    })
  )
}

export function useToast() {
  return {
    success: (message: string) => push(message, 'success'),
    error: (message: unknown, fallback?: string) =>
      push(humanizeAdminError(message, fallback), 'error'),
    info: (message: string) => push(message, 'info'),
    dismiss: (_id?: number | string) => {
      // nui-toast owns dismiss UI; keep no-op for API compatibility
    },
  }
}

export const useAdminToast = useToast
