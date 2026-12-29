import { onBeforeUnmount, onMounted, ref } from 'vue'
import type { AdminSearchHit } from '../../../../utils/admin_search'
import type { Ctx, DashboardSearchProps, SearchHit } from '../types'
import { go as goUtil } from './go'
import { onDocClick as onDocClickUtil } from './on_doc_click'
import { onInput as onInputUtil } from './on_input'
import { onKeydown as onKeydownUtil } from './on_keydown'
import { runSearch as runSearchUtil } from './run_search'
import { schedule as scheduleUtil } from './schedule'
import { withMeta as withMetaUtil } from './with_meta'

export function useDashboardSearch(props: DashboardSearchProps) {
  const rootEl = ref<HTMLElement | null>(null)
  const query = ref('')
  const results = ref<SearchHit[]>([])
  const searching = ref(false)
  const open = ref(false)
  const active = ref(0)
  let timer: ReturnType<typeof setTimeout> | null = null
  let req = 0

  const ctx: Ctx = {
    props,
    rootEl,
    query,
    results,
    searching,
    open,
    active,
    get timer() {
      return timer
    },
    set timer(value) {
      timer = value
    },
    get req() {
      return req
    },
    set req(value) {
      req = value
    },
    onInput,
    schedule,
    withMeta,
    runSearch,
    go,
    onKeydown,
    onDocClick,
  }

  function onInput(event: Event) {
    return onInputUtil(ctx, event)
  }

  function schedule() {
    return scheduleUtil(ctx)
  }

  function withMeta(hit: AdminSearchHit) {
    return withMetaUtil(ctx, hit)
  }

  async function runSearch() {
    return runSearchUtil(ctx)
  }

  function go(to: string) {
    return goUtil(ctx, to)
  }

  function onKeydown(event: KeyboardEvent) {
    return onKeydownUtil(ctx, event)
  }

  function onDocClick(event: MouseEvent) {
    return onDocClickUtil(ctx, event)
  }

  onMounted(() => {
    document.addEventListener('click', onDocClick)
  })

  onBeforeUnmount(() => {
    document.removeEventListener('click', onDocClick)
    if (timer) clearTimeout(timer)
  })

  return {
    rootEl,
    query,
    results,
    searching,
    open,
    active,
    onInput,
    go,
    onKeydown,
  }
}
