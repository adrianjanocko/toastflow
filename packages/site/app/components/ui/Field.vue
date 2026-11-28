<script setup lang="ts">
import { useId } from "vue";
import { Label } from "reka-ui";

defineProps<{
  label: string;
  hint?: string;
  /** Renders a text input bound to v-model; omit to use the default slot. */
  input?: "text" | "number" | "color";
  placeholder?: string;
  min?: number;
}>();

const model = defineModel<string | number>();
const id = useId();

// The native picker only accepts #rrggbb.
function toHex(value: unknown) {
  return typeof value === "string" && /^#[0-9a-f]{6}$/i.test(value)
    ? value
    : "#3b82f6";
}
</script>

<template>
  <div class="ui-field">
    <Label :for="id" class="ui-field__label">
      {{ label }}
      <UiHint v-if="hint" :text="hint" />
    </Label>
    <div v-if="input === 'color'" class="ui-field__color">
      <!-- Own swatch: shows any CSS color (not only hex); the native picker
           sits invisibly on top of it. -->
      <span
        class="ui-field__swatch"
        :data-empty="!model || undefined"
        :style="model ? { '--swatch': String(model) } : undefined"
      >
        <input
          :value="toHex(model)"
          type="color"
          :aria-label="`${label} picker`"
          @input="model = ($event.target as HTMLInputElement).value"
        />
      </span>
      <input
        :id="id"
        v-model="model"
        type="text"
        class="ui-input"
        :placeholder="placeholder ?? 'Not set'"
        spellcheck="false"
      />
    </div>
    <input
      v-else-if="input === 'number'"
      :id="id"
      v-model.number="model"
      type="number"
      :min="min"
      class="ui-input"
      :placeholder="placeholder"
    />
    <input
      v-else-if="input === 'text'"
      :id="id"
      v-model="model"
      type="text"
      class="ui-input"
      :placeholder="placeholder"
      spellcheck="false"
    />
    <slot v-else :id="id" />
  </div>
</template>

<style>
.ui-field {
  display: grid;
  gap: 0.375rem;
  min-width: 0;
}

.ui-field__label {
  display: inline-flex;
  min-width: 0;
  align-items: center;
  gap: 0.3rem;
  font-size: 0.8125rem;
  font-weight: 500;
  color: var(--site-muted);
}

.ui-input {
  width: 100%;
  height: 2rem;
  padding: 0 0.625rem;
  border: 1px solid var(--site-line);
  border-radius: var(--site-radius-sm);
  background: var(--site-raised);
  color: var(--site-text);
  font-size: 0.875rem;
  transition: border-color 120ms ease;
}

textarea.ui-input {
  height: auto;
  min-height: 4rem;
  padding: 0.5rem 0.625rem;
  resize: vertical;
}

.ui-input::placeholder {
  color: var(--site-faint);
}

.ui-input:hover {
  border-color: var(--site-line-strong);
}

.ui-input:focus {
  border-color: var(--site-blue);
  outline: none;
  box-shadow: 0 0 0 3px color-mix(in srgb, var(--site-blue) 20%, transparent);
}

.ui-field__color {
  display: flex;
  gap: 0.375rem;
}

.ui-field__swatch {
  position: relative;
  width: 2rem;
  height: 2rem;
  flex-shrink: 0;
  border: 1px solid var(--site-line-strong);
  border-radius: var(--site-radius-sm);
  background: var(--swatch);
  overflow: hidden;
}

/* Not set: a light checkerboard instead of a fake color. */
.ui-field__swatch[data-empty] {
  background:
    conic-gradient(
        var(--site-line) 25%,
        transparent 0 50%,
        var(--site-line) 0 75%,
        transparent 0
      )
      0 0 / 10px 10px,
    var(--site-raised);
}

.ui-field__swatch input {
  position: absolute;
  inset: 0;
  width: 100%;
  height: 100%;
  opacity: 0;
  cursor: pointer;
}

.ui-field__swatch:focus-within {
  outline: 2px solid var(--site-blue);
  outline-offset: 2px;
}
</style>
