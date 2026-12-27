<template>
  <section
    ref="rootEl"
    :id="domId"
    class="nuc-section nuc-pulse nuc-panel"
    aria-labelledby="nuc-pulse-title"
  >
    <div class="nuc-pulse-copy">
      <p class="nuc-eyebrow">{{ copy.pulseEyebrow }}</p>
      <h2 id="nuc-pulse-title" class="nuc-title nuc-pulse-title">
        {{ copy.pulseTitle }}
      </h2>
      <p class="nuc-support">{{ copy.pulseSupport }}</p>
      <p class="nuc-pulse-compare">{{ copy.pulseCompare }}</p>
      <button type="button" class="nuc-next" @click="onCta">
        <span>{{ copy.pulseCta }}</span>
        <nui-icon icon="mdi:arrow-down" mode="svg" />
      </button>
    </div>

    <div ref="stageEl" class="nuc-pulse-stage">
      <div class="nuc-pulse-axis">
        <span class="nuc-pulse-axis-label">
          {{ copy.pulseShellsAxis }}
        </span>
        <ul class="nuc-pulse-shells">
          <li
            v-for="(shell, index) in shells"
            :key="shell"
            class="nuc-pulse-shell"
            :class="{ 'is-on': index < shellsActive }"
          >
            {{ shell }}
          </li>
        </ul>
      </div>

      <div class="nuc-pulse-chart">
        <div class="nuc-pulse-row nuc-pulse-row-flat">
          <div class="nuc-pulse-row-meta">
            <span class="nuc-pulse-row-label">
              {{ copy.pulseNucleifyLabel }}
            </span>
            <span class="nuc-pulse-row-value">
              {{ copy.pulseCostSuffix }}{{ nucleifyCost }}
            </span>
          </div>
          <div class="nuc-pulse-track" aria-hidden="true">
            <span
              class="nuc-pulse-fill nuc-pulse-fill-flat"
              :style="{ width: nucleifyWidth }"
            />
          </div>
          <p class="nuc-pulse-row-note">
            {{ nucleifyCost }}× {{ copy.pulseUnitLabel }}
          </p>
        </div>

        <div class="nuc-pulse-row nuc-pulse-row-tax">
          <div class="nuc-pulse-row-meta">
            <span class="nuc-pulse-row-label">
              {{ copy.pulseTraditionalLabel }}
            </span>
            <span class="nuc-pulse-row-value">
              {{ copy.pulseCostSuffix }}{{ traditionalCost }}
            </span>
          </div>
          <div class="nuc-pulse-track" aria-hidden="true">
            <span
              class="nuc-pulse-fill nuc-pulse-fill-tax"
              :style="{ width: traditionalWidth }"
            />
          </div>
          <p class="nuc-pulse-row-note">
            {{ traditionalCost }}× {{ copy.pulseUnitLabel }}
          </p>
        </div>
      </div>

      <p
        class="nuc-pulse-status"
        :class="{ 'is-on': isScaling || showStatus, 'is-scaling': isScaling }"
      >
        <template v-if="isScaling">
          <nui-icon
            icon="mdi:loading"
            class="nuc-pulse-status-spin"
            mode="svg"
          />
          <span>
            {{ copy.pulseScaling }}
            <span class="nuc-pulse-status-dots" aria-hidden="true" />
          </span>
        </template>
        <template v-else>
          <span class="nuc-pulse-status-dot" />
          {{ copy.pulseStatus }}
        </template>
      </p>
    </div>
  </section>
</template>

<script setup lang="ts">
import { usePulseSection } from './utils/use_pulse_section'

defineOptions({ inheritAttrs: false })

const {
  rootEl,
  domId,
  copy,
  shells,
  stageEl,
  shellsActive,
  showStatus,
  isScaling,
  traditionalCost,
  nucleifyCost,
  traditionalWidth,
  nucleifyWidth,
  onCta,
} = usePulseSection()
</script>

<style lang="scss" scoped src="./_index.scss" />
