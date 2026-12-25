<template>
  <aside class="admin-rail" aria-label="Admin navigation">
    <div class="admin-rail-brand">
      <span class="admin-rail-brand-name">Nucleify</span>
      <span class="admin-rail-brand-meta">Admin</span>
    </div>
    <nav class="admin-rail-nav">
      <NuxtLink
        :to="dashboardTo"
        class="admin-rail-link"
        :class="{ 'is-active': isActive(dashboardTo, true) }"
        :aria-current="isActive(dashboardTo, true) ? 'page' : undefined"
      >
        <span class="admin-rail-link-icon" aria-hidden="true" v-html="iconSvg('Dashboard')" />
        <span class="admin-rail-link-label">Dashboard</span>
      </NuxtLink>

      <div
        v-for="group in groups"
        :key="group.label"
        class="admin-rail-group"
      >
        <button
          type="button"
          class="admin-rail-group-label"
          :aria-expanded="!groupCollapsed[group.label]"
          @click="toggleGroup(group.label)"
        >
          <span class="admin-rail-group-label-text">{{ group.label }}</span>
          <span
            class="admin-rail-group-chevron"
            :class="{ 'is-collapsed': groupCollapsed[group.label] }"
            aria-hidden="true"
          />
        </button>
        <template v-if="!groupCollapsed[group.label]">
          <NuxtLink
            v-for="item in group.items"
            :key="item.to"
            :to="item.to"
            class="admin-rail-link"
            :class="{ 'is-active': isActive(item.to) }"
            :aria-current="isActive(item.to) ? 'page' : undefined"
          >
            <span
              class="admin-rail-link-icon"
              aria-hidden="true"
              v-html="iconSvg(item.label)"
            />
            <span class="admin-rail-link-label">{{ item.label }}</span>
            <span
              v-if="item.badge"
              class="admin-rail-link-badge"
            >
              {{ item.badge }}
            </span>
          </NuxtLink>
        </template>
      </div>
    </nav>
    <div class="admin-rail-footer">
      <p class="admin-muted admin-rail-footer-email" style="margin: 0 0 0.75rem; font-size: 0.75rem">
        {{ email }}
      </p>
      <nui-button
        variant="outlined"
        label="Sign out"
        @click="emit('sign-out')"
      />
    </div>
  </aside>
</template>

<script setup lang="ts">
import { adminNavIconSvg } from '../../utils/admin_nav_icons'

export type RailItem = {
  label: string
  to: string
  badge?: string | number
}
export type RailGroup = { label: string; items: RailItem[] }

export type AdminRailItem = RailItem
export type AdminRailGroup = RailGroup

const props = defineProps<{
  lang: string
  email: string
  groups: RailGroup[]
}>()

const emit = defineEmits<{
  'sign-out': []
}>()

const route = useRoute()
const dashboardTo = computed(() => `/${props.lang}`)
const groupCollapsed = ref<Record<string, boolean>>({})

function iconSvg(label: string): string {
  return adminNavIconSvg(label)
}

onMounted(() => {
  if (!import.meta.client) return
  try {
    groupCollapsed.value = JSON.parse(
      localStorage.getItem('admin-rail-groups') || '{}'
    ) as Record<string, boolean>
  } catch {
    groupCollapsed.value = {}
  }
})

function toggleGroup(label: string) {
  groupCollapsed.value = {
    ...groupCollapsed.value,
    [label]: !groupCollapsed.value[label],
  }
  if (import.meta.client) {
    localStorage.setItem(
      'admin-rail-groups',
      JSON.stringify(groupCollapsed.value)
    )
  }
}

function isActive(to: string, exact = false): boolean {
  const path = route.path.replace(/\/$/, '') || '/'
  if (exact) return path === to
  return path === to || path.startsWith(`${to}/`)
}
</script>

<style lang="scss">
.admin-rail {
  position: fixed;
  top: 0;
  left: 0;
  bottom: 0;
  z-index: 20;
  display: flex;
  flex-direction: column;
  box-sizing: border-box;
  width: var(--admin-rail-width);
  height: 100dvh;
  max-height: 100dvh;
  overflow: hidden;
  padding: 1.25rem 0.75rem;
  background: var(--admin-rail);
  border-right: 1px solid var(--admin-rail-border);
  transition:
    transform 0.18s ease,
    width 0.18s ease,
    padding 0.18s ease,
    border-color 0.18s ease;

  &-brand {
    flex-shrink: 0;
    display: flex;
    flex-direction: column;
    gap: 0.15rem;
    padding: 0.35rem 0.75rem 1.25rem;
    border-bottom: 1px solid var(--admin-rail-border);
    margin-bottom: 1rem;

    &-name {
      font-size: 0.95rem;
      font-weight: 600;
      letter-spacing: 0.02em;
    }

    &-meta {
      font-family: var(--admin-mono);
      font-size: 0.65rem;
      color: var(--admin-muted);
      text-transform: uppercase;
      letter-spacing: 0.08em;
    }
  }

  &-nav {
    display: flex;
    flex-direction: column;
    gap: 1rem;
    flex: 1 1 auto;
    min-height: 0;
    overflow-x: hidden;
    overflow-y: auto;
  }

  &-group {
    display: flex;
    flex-direction: column;
    gap: 0.15rem;
    padding-top: 0.35rem;

    &-label {
      display: flex;
      align-items: center;
      justify-content: space-between;
      gap: 0.5rem;
      width: 100%;
      margin: 0 0 0.35rem;
      padding: 0.55rem 0.75rem;
      border: 0;
      border-top: 1px solid var(--admin-rail-border);
      border-bottom: 1px solid var(--admin-rail-border);
      background: color-mix(in srgb, var(--admin-surface-2) 70%, transparent);
      font-family: var(--admin-mono);
      font-size: 0.68rem;
      font-weight: 700;
      letter-spacing: 0.12em;
      text-transform: uppercase;
      color: var(--admin-text);
      text-align: left;
      cursor: pointer;

      &:hover {
        background: var(--admin-surface-2);
      }

      &-text {
        min-width: 0;
      }
    }

    &-chevron {
      flex-shrink: 0;
      width: 0.4rem;
      height: 0.4rem;
      border-right: 1.5px solid var(--admin-muted);
      border-bottom: 1.5px solid var(--admin-muted);
      transform: rotate(45deg);
      transition: transform 0.12s ease;

      &.is-collapsed {
        transform: rotate(-45deg);
      }
    }
  }

  &-link {
    display: flex;
    align-items: center;
    gap: 0.55rem;
    padding: 0.55rem 0.75rem;
    border-radius: var(--admin-radius);
    color: var(--admin-muted);
    font-size: 0.875rem;
    transition:
      background 0.12s ease,
      color 0.12s ease;

    &-icon {
      flex-shrink: 0;
      display: inline-flex;
      width: 1rem;
      height: 1rem;
      opacity: 0.85;

      svg {
        width: 100%;
        height: 100%;
        display: block;
      }
    }

    &-label {
      min-width: 0;
      flex: 1 1 auto;
    }

    &:hover {
      color: var(--admin-text);
      background: var(--admin-surface-2);
    }

    &:hover &-icon,
    &.is-active &-icon {
      opacity: 1;
    }

    &.is-active {
      color: var(--admin-text);
      background: var(--admin-surface-2);
      border-left: 2px solid var(--admin-accent);
      padding-left: calc(0.75rem - 2px);
    }
  }

  &-footer {
    flex-shrink: 0;
    padding: 0.75rem;
    border-top: 1px solid var(--admin-rail-border);
    margin-top: 1rem;
  }

  &-link {
    &-badge {
      margin-left: 0.35rem;
      padding: 0.05rem 0.35rem;
      border: 1px solid var(--admin-border);
      font-family: var(--admin-mono);
      font-size: 0.6rem;
      color: var(--admin-muted);
    }
  }
}
</style>
