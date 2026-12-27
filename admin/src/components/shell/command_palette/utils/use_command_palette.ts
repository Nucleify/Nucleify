import { nextTick, ref, watch } from 'vue'
import type { AdminSearchHit } from '../../../../utils/admin_search'
import type { CommandPaletteEmit, CommandPaletteProps, Ctx } from '../types'
import { go as goUtil } from './go'
import { goActive as goActiveUtil } from './go_active'
import { move as moveUtil } from './move'
import { runSearch as runSearchUtil } from './run_search'

export function useCommandPalette(
  props: CommandPaletteProps,
  emit: CommandPaletteEmit
) {
  const query = ref('')

  const hits = ref<AdminSearchHit[]>([])

  const loading = ref(false)

  const active = ref(0)

  const inputEl = ref<HTMLInputElement | null>(null)

  let timer: ReturnType<typeof setTimeout> | null = null

  const ctx: Ctx = {
    props,
    emit,
    query,
    hits,
    loading,
    active,
    inputEl,
    get timer() {
      return timer
    },
    set timer(value) {
      timer = value
    },
    runSearch,
    move,
    goActive,
    go,
  }

  async function runSearch(value: string) {
    return runSearchUtil(ctx, value)
  }

  function move(delta: number) {
    return moveUtil(ctx, delta)
  }

  function goActive() {
    return goActiveUtil(ctx)
  }

  async function go(hit: AdminSearchHit) {
    return goUtil(ctx, hit)
  }

  watch(
    () => props.open,
    async (open) => {
      if (!open) return
      query.value = ''
      hits.value = []
      active.value = 0
      await nextTick()
      inputEl.value?.focus()
    }
  )

  watch(query, (value) => {
    if (timer) clearTimeout(timer)
    timer = setTimeout(() => void runSearch(value), 220)
  })

  return { query, hits, loading, active, inputEl, move, goActive, go }
}
