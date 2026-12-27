<template>
  <section
    ref="rootEl"
    :id="domId"
    class="nuc-close nuc-panel"
    :class="{ 'is-form': formOpen }"
    aria-labelledby="nuc-ask-title"
  >
    <div class="nuc-close-stage">
      <div class="nuc-close-pitch" :aria-hidden="formOpen">
        <div class="nuc-close-panel">
          <div class="nuc-close-copy">
            <h2 id="nuc-ask-title" class="nuc-title">
              {{ copy.askTitle }}
            </h2>
            <p class="nuc-support">{{ copy.askSupport }}</p>
          </div>
          <div class="nuc-close-cta">
            <nui-button
              :label="copy.askCta"
              variant="primary"
              icon="mdi:send-outline"
              :iconPos.prop="'right'"
              @click="openForm"
            />
          </div>
        </div>
      </div>

      <div
        class="nuc-close-commerce"
        :aria-hidden="!formOpen"
        :inert="!formOpen"
      >
        <header class="nuc-close-commerce-head">
          <div>
            <h3 class="nuc-close-commerce-title">
              {{ copy.askModalTitle }}
            </h3>
          </div>
          <button
            type="button"
            class="nuc-close-back"
            :aria-label="copy.askCancel"
            @click="closeForm"
          >
            <nui-icon icon="mdi:arrow-left" mode="svg" />
            <span>{{ copy.askCancel }}</span>
          </button>
        </header>
        <p class="nuc-close-commerce-support">
          {{ copy.askModalSupport }}
        </p>

        <form
          class="nuc-close-form"
          novalidate
          toolname="ask_migration_question"
          tooldescription="Ask a question about Nucleify frontend framework migration."
          @submit.prevent="onSubmit"
        >
          <div class="nuc-close-grid">
            <div class="nuc-close-field">
              <span class="nuc-close-label">{{ copy.askEmailLabel }}</span>
              <nui-input-text
                :key="`email-${formKey}`"
                ref="emailInput"
                type="email"
                name="email"
                fluid
                autocomplete="email"
                :placeholder="copy.askEmailPlaceholder"
                :invalid.prop="Boolean(errors.email)"
                @input="onEmailInput"
              />
              <span v-if="errors.email" class="nuc-close-error" role="alert">
                {{ errors.email }}
              </span>
            </div>

            <div
              class="nuc-close-field"
              :class="{ 'is-select-open': selectOpen }"
            >
              <span class="nuc-close-label">{{ copy.askTypeLabel }}</span>
              <nui-select
                :key="`type-${formKey}`"
                ref="typeSelect"
                :options.prop="typeOptions"
                :value.prop="websiteType"
                fluid
                :placeholder="copy.askTypePlaceholder"
                :invalid.prop="Boolean(errors.website_type)"
                @nui-select-open="setSelectOpen(true)"
                @nui-change="onTypeChange"
              />
              <span
                v-if="errors.website_type"
                class="nuc-close-error"
                role="alert"
              >
                {{ errors.website_type }}
              </span>
            </div>

            <div class="nuc-close-field nuc-close-field-wide">
              <span class="nuc-close-label">{{ copy.askNoteLabel }}</span>
              <nui-textarea
                :key="`note-${formKey}`"
                ref="noteInput"
                name="message"
                fluid
                :rows="4"
                :placeholder="copy.askNotePlaceholder"
                :invalid.prop="Boolean(errors.message)"
                @input="onNoteInput"
              />
              <span v-if="errors.message" class="nuc-close-error" role="alert">
                {{ errors.message }}
              </span>
            </div>
          </div>

          <div class="nuc-close-foot">
            <div class="nuc-close-actions">
              <nui-button
                type="button"
                variant="primary"
                :label="copy.askSubmit"
                :loading="loading"
                :disabled="loading"
                fluid
                width="100%"
                icon="mdi:send-outline"
                :iconPos.prop="'right'"
                @click="onSubmit"
              />
            </div>
          </div>
        </form>
      </div>
    </div>
  </section>
</template>

<script setup lang="ts">
import { useAskSection } from './use_ask_section'

defineOptions({ inheritAttrs: false })

let {
  rootEl,
  domId,
  copy,
  typeOptions,
  formOpen,
  formKey,
  selectOpen,
  setSelectOpen,
  loading,
  websiteType,
  emailInput,
  typeSelect,
  noteInput,
  errors,
  openForm,
  closeForm,
  onEmailInput,
  onTypeChange,
  onNoteInput,
  onSubmit,
} = useAskSection()
</script>

<style lang="scss" scoped src="./_index.scss" />
