<template>
  <div
    class="admin-skeleton"
    :class="[`admin-skeleton--${variant}`]"
    :style="style"
    aria-hidden="true"
  />
</template>

<script setup lang="ts">
import { computed } from 'vue'

const props = withDefaults(
  defineProps<{
    /** Visual shape matching a real control. */
    variant?:
      | 'block'
      | 'text'
      | 'label'
      | 'input'
      | 'button'
      | 'chip'
      | 'icon'
      | 'thumb'
    width?: string
    height?: string
  }>(),
  {
    variant: 'block',
    width: undefined,
    height: undefined,
  }
)

const style = computed(() => {
  const out: Record<string, string> = {}
  // Explicit size must beat variant min-width/min-height (e.g. icon → 36px).
  if (props.width) {
    out.width = props.width
    out.minWidth = props.width
    out.maxWidth = props.width
  }
  if (props.height) {
    out.height = props.height
    out.minHeight = props.height
    out.maxHeight = props.height
  }
  return out
})
</script>

<style lang="scss">
@keyframes admin-skeleton {
  0% {
    background-position: 100% 0;
  }

  100% {
    background-position: -100% 0;
  }
}

.admin {
  &-skeleton {
    display: block;
    flex-shrink: 0;
    border-radius: var(--admin-radius);
    background: linear-gradient(
      90deg,
      var(--admin-surface-2) 0%,
      var(--admin-surface) 50%,
      var(--admin-surface-2) 100%
      );
    background-size: 200% 100%;
    animation: admin-skeleton 1.2s ease-in-out infinite;

    &--block {
      width: 100%;
      height: 1.25rem;
    }

    &--text {
      width: 100%;
      height: 0.8125rem;
      max-width: 100%;
    }
  }

  &-table {
    .admin-skeleton {
      &--text,
      &--icon {
        display: inline-block;
        vertical-align: middle;
      }
    }
  }

  &-skeleton {
    &--label {
      width: 3.5rem;
      height: 0.65rem;
    }

    &--input {
      width: 100%;
      height: var(--admin-control-h);
      min-height: var(--admin-control-h);
    }

    &--button {
      width: 5.5rem;
      height: var(--admin-control-h);
      min-height: var(--admin-control-h);
    }

    &--chip {
      width: 4.75rem;
      height: var(--admin-control-h);
      min-height: var(--admin-control-h);
    }

    &--icon {
      width: var(--admin-control-h);
      height: var(--admin-control-h);
      min-width: var(--admin-control-h);
      min-height: var(--admin-control-h);
    }

    &--thumb {
      width: 100%;
      aspect-ratio: 1;
      height: auto;
    }
  }
}
</style>
