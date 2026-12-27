<template>
  <div
    class="nuc-slice"
    :class="visibilityClasses"
    :data-module="active.id"
    @mouseenter="setHovering(true)"
    @mouseleave="setHovering(false)"
  >
    <div class="nuc-core-board">
      <div class="nuc-core-stage">
        <NucHomeHoloCube
          v-if="showAnyCube"
          :focus="focusId"
          :faces="faceMeta"
          :paused="hovering || paused"
          @focus="focusLane"
        />

        <div v-if="showAnyGlance" class="nuc-core-readout" aria-live="polite">
          <div
            class="nuc-core-readout-copy"
            :key="`${active.id}:${focused.id}`"
          >
            <p class="nuc-core-readout-file">{{ focused.title }}</p>
            <p class="nuc-core-readout-dir">{{ laneHint(focused.path) }}</p>
            <p class="nuc-core-readout-detail">{{ focused.detail }}</p>
            <p class="nuc-core-integrity">{{ liveLabel }}</p>
          </div>
        </div>
      </div>

      <div
        v-if="showAnyGlance"
        class="nuc-core-picks"
        role="tablist"
        aria-label="Shared modules"
      >
        <button
          v-for="(item, index) in moduleList"
          :key="item.id"
          type="button"
          role="tab"
          class="nuc-core-pick"
          :class="{ 'is-active': index === activeIndex }"
          :aria-selected="index === activeIndex"
          :aria-label="item.name"
          @mouseenter="select(index, false)"
          @focus="select(index, false)"
          @click="select(index, true)"
        >
          <nui-icon :icon="item.icon" />
          <span>{{ shortName(item.name) }}</span>
        </button>
      </div>
    </div>
  </div>
</template>

<script setup lang="ts">
import NucHomeHoloCube from '@shared_modules/nuc_cms/parts/holo_cube/index.vue'

import type { ModuleBoardProps } from './types'
import { useModuleBoard } from './use_module_board'

const props = defineProps<ModuleBoardProps>()

const {
  moduleList,
  liveLabel,
  showAnyCube,
  showAnyGlance,
  visibilityClasses,
  activeIndex,
  paused,
  hovering,
  setHovering,
  select,
  focusId,
  active,
  focused,
  faceMeta,
  shortName,
  laneHint,
  focusLane,
} = useModuleBoard(props)
</script>

<style lang="scss" scoped src="./_index.scss" />
