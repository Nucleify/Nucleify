import type { AdminAction } from '@admin'
import { useHead } from '#imports'
import { computed, onMounted, ref } from 'vue'
import { ACTION_ORDER } from './constants'
import type { MatrixRow, PermRow, RoleRow } from './types'

import { apiRequest, flashToast, resolveApiHandleData } from '@shared_modules'

export function useRolesPage() {
  useHead({ title: 'Roles' })

  const roles = ref<RoleRow[]>([])
  const permissions = ref<PermRow[]>([])
  const draft = ref<Record<string, string[]>>({})
  const baseline = ref<Record<string, string[]>>({})
  const selectedId = ref<string | null>(null)
  const loading = ref(true)
  const saving = ref(false)
  const error = ref('')

  const selected = computed(
    () => roles.value.find((role) => role.id === selectedId.value) ?? null
  )

  const matrixDisabled = computed(
    () => saving.value || !selected.value || isLocked(selected.value)
  )

  const dirtyRoleIds = computed(() =>
    roles.value
      .filter(
        (role) => !sameSlugs(draft.value[role.id], baseline.value[role.id])
      )
      .map((role) => role.id)
  )

  const actionColumns = computed(() => {
    const found = new Set<string>()
    for (const perm of permissions.value) {
      const action = actionOf(perm.slug)
      if (action) found.add(action)
    }
    return [...found].sort((a, b) => {
      const ai = ACTION_ORDER.indexOf(a as (typeof ACTION_ORDER)[number])
      const bi = ACTION_ORDER.indexOf(b as (typeof ACTION_ORDER)[number])
      const aRank = ai === -1 ? ACTION_ORDER.length : ai
      const bRank = bi === -1 ? ACTION_ORDER.length : bi
      if (aRank !== bRank) return aRank - bRank
      return a.localeCompare(b)
    })
  })

  const matrixRows = computed((): MatrixRow[] => {
    const byResource = new Map<string, Record<string, string>>()
    for (const perm of permissions.value) {
      const resource = resourceOf(perm.slug)
      const action = actionOf(perm.slug)
      if (!resource || !action) continue
      const actions = byResource.get(resource) ?? {}
      actions[action] = perm.slug
      byResource.set(resource, actions)
    }
    return [...byResource.entries()]
      .sort(([a], [b]) => a.localeCompare(b))
      .map(([resource, known]) => {
        const actions: Record<string, string> = {}
        for (const action of actionColumns.value) {
          actions[action] = known[action] ?? `${resource}.${action}`
        }
        return {
          resource,
          label: labelResource(resource),
          actions,
        }
      })
  })

  const allSlugs = computed(() =>
    matrixRows.value.flatMap((row) => rowSlugs(row))
  )

  const allState = computed(() =>
    selectionState(selected.value?.id, allSlugs.value)
  )

  const primary = computed((): AdminAction[] => {
    const role = selected.value
    return [
      {
        id: 'save',
        label: 'Save',
        disabled: saving.value || !role || isLocked(role) || !isDirty(role.id),
        onClick: () => saveSelected(),
      },
    ]
  })

  const more = computed((): AdminAction[] => [
    {
      id: 'reset',
      label: 'Discard changes',
      disabled:
        !selected.value ||
        isLocked(selected.value) ||
        !isDirty(selected.value.id) ||
        saving.value,
      onClick: () => {
        if (selected.value) resetRole(selected.value.id)
      },
    },
    { id: 'refresh', label: 'Refresh', onClick: () => load() },
    {
      id: 'export',
      label: 'Export all',
      onClick: () => {
        const blob = new Blob([JSON.stringify(draft.value, null, 2)], {
          type: 'application/json',
        })
        const url = URL.createObjectURL(blob)
        const a = document.createElement('a')
        a.href = url
        a.download = 'roles-permissions.json'
        a.click()
        URL.revokeObjectURL(url)
      },
    },
  ])

  function resourceOf(slug: string) {
    const i = slug.lastIndexOf('.')
    return i === -1 ? slug : slug.slice(0, i)
  }

  function actionOf(slug: string) {
    const i = slug.lastIndexOf('.')
    return i === -1 ? '' : slug.slice(i + 1)
  }

  function labelResource(resource: string) {
    return resource
      .split('.')
      .map((part) => part.charAt(0).toUpperCase() + part.slice(1))
      .join(' · ')
  }

  function sameSlugs(a: string[] | undefined, b: string[] | undefined) {
    const left = [...(a ?? [])].sort()
    const right = [...(b ?? [])].sort()
    if (left.length !== right.length) return false
    return left.every((slug, i) => slug === right[i])
  }

  function isDirty(roleId: string) {
    return dirtyRoleIds.value.includes(roleId)
  }

  function isLocked(role: RoleRow) {
    return role.slug === 'owner'
  }

  function hasPerm(roleId: string, slug: string) {
    return draft.value[roleId]?.includes(slug) ?? false
  }

  function draftCount(roleId: string) {
    return draft.value[roleId]?.length ?? 0
  }

  function cellSlug(row: MatrixRow, action: string) {
    return row.actions[action] ?? `${row.resource}.${action}`
  }

  function rowSlugs(row: MatrixRow) {
    return actionColumns.value.map((action) => cellSlug(row, action))
  }

  function columnSlugs(action: string) {
    return matrixRows.value.map((row) => cellSlug(row, action))
  }

  function selectionState(roleId: string | undefined, slugs: string[]) {
    if (!roleId || !slugs.length) {
      return { checked: false, indeterminate: false, key: 'empty' }
    }
    const on = slugs.filter((slug) => hasPerm(roleId, slug)).length
    const checked = on === slugs.length
    const indeterminate = on > 0 && on < slugs.length
    return { checked, indeterminate, key: `${on}/${slugs.length}` }
  }

  function rowState(row: MatrixRow) {
    return selectionState(selected.value?.id, rowSlugs(row))
  }

  function columnState(action: string) {
    return selectionState(selected.value?.id, columnSlugs(action))
  }

  function selectRole(roleId: string) {
    selectedId.value = roleId
  }

  function toggle(roleId: string, slug: string, checked: boolean) {
    const role = roles.value.find((r) => r.id === roleId)
    if (!role || isLocked(role)) return
    const current = new Set(draft.value[roleId] ?? [])
    if (checked) current.add(slug)
    else current.delete(slug)
    draft.value = { ...draft.value, [roleId]: [...current] }
  }

  function toggleSlugs(roleId: string, slugs: string[], checked: boolean) {
    const role = roles.value.find((r) => r.id === roleId)
    if (!role || isLocked(role) || !slugs.length) return
    const current = new Set(draft.value[roleId] ?? [])
    for (const slug of slugs) {
      if (checked) current.add(slug)
      else current.delete(slug)
    }
    draft.value = { ...draft.value, [roleId]: [...current] }
  }

  function checkedFromEvent(event: Event) {
    const detail = (event as CustomEvent<{ checked?: boolean }>).detail
    if (detail && typeof detail.checked === 'boolean') return detail.checked
    const host = event.currentTarget as { checked?: boolean } | null
    return Boolean(host?.checked)
  }

  function onToggle(roleId: string, slug: string, event: Event) {
    toggle(roleId, slug, checkedFromEvent(event))
  }

  function onToggleSlugs(slugs: string[], event: Event) {
    const role = selected.value
    if (!role) return
    toggleSlugs(role.id, slugs, checkedFromEvent(event))
  }

  function resetRole(roleId: string) {
    draft.value = {
      ...draft.value,
      [roleId]: [...(baseline.value[roleId] ?? [])],
    }
  }

  async function load(opts?: { quiet?: boolean }) {
    if (!opts?.quiet) loading.value = true
    error.value = ''
    try {
      const [roleRows, permRows] = await Promise.all([
        apiRequest<RoleRow[]>('/api/admin/roles').then(resolveApiHandleData<RoleRow[]>),
        apiRequest<PermRow[]>('/api/admin/permissions').then(resolveApiHandleData<PermRow[]>),
      ])
      roles.value = roleRows ?? []
      permissions.value = permRows ?? []
      const next: Record<string, string[]> = {}
      for (const role of roles.value) {
        next[role.id] = [...(role.permission_slugs ?? [])]
      }
      draft.value = next
      baseline.value = Object.fromEntries(
        Object.entries(next).map(([id, slugs]) => [id, [...slugs]])
      )
      if (
        !selectedId.value ||
        !roles.value.some((role) => role.id === selectedId.value)
      ) {
        selectedId.value = roles.value[0]?.id ?? null
      }
    } catch (e) {
      error.value = e instanceof Error ? e.message : 'Failed to load roles'
      flashToast(typeof e === 'string' ? e : (e instanceof Error && e.message ? e.message : "Couldn't load roles. Try refreshing."), 'error')
    } finally {
      loading.value = false
    }
  }

  async function saveSelected() {
    const role = selected.value
    if (!role || isLocked(role) || !isDirty(role.id)) return
    saving.value = true
    error.value = ''
    try {
      resolveApiHandleData(await apiRequest(`/api/admin/roles/${role.id}/permissions`, 'PUT', {
        permission_slugs: draft.value[role.id] ?? [],
      }))
      flashToast('Role saved.', 'success')
      await load({ quiet: true })
    } catch (e) {
      error.value = e instanceof Error ? e.message : 'Save failed'
      flashToast(typeof e === 'string' ? e : (e instanceof Error && e.message ? e.message : "Couldn't save role. Try again."), 'error')
    } finally {
      saving.value = false
    }
  }

  onMounted(() => {
    void load()
  })

  return {
    roles,
    permissions,
    selectedId,
    loading,
    saving,
    error,
    selected,
    matrixDisabled,
    actionColumns,
    matrixRows,
    allSlugs,
    allState,
    primary,
    more,
    isDirty,
    isLocked,
    hasPerm,
    draftCount,
    cellSlug,
    rowSlugs,
    columnSlugs,
    rowState,
    columnState,
    selectRole,
    onToggle,
    onToggleSlugs,
    resetRole,
    saveSelected,
  }
}
