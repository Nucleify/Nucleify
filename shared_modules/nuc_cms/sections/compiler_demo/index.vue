<template>
  <section
    ref="rootEl"
    :id="domId"
    class="nuc-section nuc-compiler nuc-panel"
    aria-labelledby="nuc-compiler-title"
    :style="{ '--emit-color': active.color }"
  >
    <div class="nuc-compiler-copy">
      <p class="nuc-eyebrow">{{ copy.compilerEyebrow }}</p>
      <h2 id="nuc-compiler-title" class="nuc-title nuc-compiler-title">
        {{ copy.compilerTitle }}
      </h2>
      <p class="nuc-support">{{ copy.compilerSupport }}</p>
      <a :href="docsHref" class="nuc-next">
        <span>{{ copy.compilerCta }}</span>
        <nui-icon icon="mdi:arrow-right" mode="svg" />
      </a>
    </div>

    <div
      class="nuc-compiler-board"
      @mouseenter="hovering = true"
      @mouseleave="hovering = false"
    >
      <div class="nuc-compiler-window">
        <ol
          class="nuc-compiler-code"
          :key="active.id"
          :style="{ '--code-lines': maxLines }"
        >
          <li
            v-for="(line, index) in displayLines"
            :key="`${active.id}-${index}`"
            :class="{ 'is-pad': index >= active.snippet.length }"
            :aria-hidden="index >= active.snippet.length ? 'true' : undefined"
          >
            <span class="nuc-compiler-ln"
              >{{ String(index + 1).padStart(2, '0') }}</span
            >
            <code>
              <span
                v-for="(tok, tokIndex) in highlightSnippetLine(line)"
                :key="`${active.id}-${index}-${tokIndex}`"
                :class="`is-${tok.kind}`"
                >{{ tok.text }}</span
              >
            </code>
          </li>
        </ol>

        <div class="nuc-compiler-shells" role="tablist">
          <button
            v-for="node in nodes"
            :key="node.id"
            type="button"
            role="tab"
            class="nuc-compiler-shell"
            :class="{ 'is-active': node.id === active.id }"
            :style="{ '--node-color': node.color }"
            :aria-selected="node.id === active.id"
            @mouseenter="select(node.id, false)"
            @focus="select(node.id, false)"
            @click="select(node.id, true)"
          >
            <nui-icon :icon="node.icon" mode="svg" />
            <span>{{ node.label }}</span>
          </button>
        </div>
      </div>
    </div>
  </section>
</template>

<script setup lang="ts">
import { highlightSnippetLine } from './utils/highlight_snippet_line'
import { useCompilerDemoSection } from './utils/use_compiler_demo_section'

defineOptions({ inheritAttrs: false })

const {
  rootEl,
  domId,
  copy,
  nodes,
  docsHref,
  hovering,
  active,
  maxLines,
  displayLines,
  select,
} = useCompilerDemoSection()
</script>

<style lang="scss" scoped src="./_index.scss" />
