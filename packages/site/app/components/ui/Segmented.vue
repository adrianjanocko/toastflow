<script setup lang="ts" generic="T extends string | number">
import { ToggleGroupItem, ToggleGroupRoot } from "reka-ui";

const model = defineModel<T>({ required: true });

defineProps<{
  options: readonly {
    value: T;
    label: string;
    icon?: string;
    title?: string;
  }[];
  label: string;
  iconOnly?: boolean;
}>();

// Reka emits `undefined` when the active item is clicked again; a segmented
// control always keeps one value selected.
function onUpdate(value: unknown) {
  if (value !== undefined && value !== null && value !== "") {
    model.value = value as T;
  }
}
</script>

<template>
  <ToggleGroupRoot
    type="single"
    :model-value="model"
    :aria-label="label"
    class="ui-seg"
    @update:model-value="onUpdate"
  >
    <ToggleGroupItem
      v-for="option in options"
      :key="String(option.value)"
      :value="option.value"
      :aria-label="iconOnly ? (option.title ?? option.label) : undefined"
      :title="option.title ?? (iconOnly ? option.label : undefined)"
      class="ui-seg__item"
    >
      <UIcon v-if="option.icon" :name="option.icon" class="ui-seg__icon" />
      <span v-if="!iconOnly" class="ui-seg__label">{{ option.label }}</span>
    </ToggleGroupItem>
  </ToggleGroupRoot>
</template>

<style>
.ui-seg {
  display: flex;
  width: 100%;
  gap: 2px;
  padding: 2px;
  border-radius: var(--site-radius-sm);
  background: var(--site-surface);
  border: 1px solid var(--site-line);
}

.ui-seg__item {
  display: inline-flex;
  flex: 1 1 0;
  min-width: 0;
  align-items: center;
  justify-content: center;
  gap: 0.3rem;
  height: 1.75rem;
  padding: 0 0.5rem;
  border-radius: 6px;
  font-size: 0.8125rem;
  font-weight: 500;
  color: var(--site-muted);
  white-space: nowrap;
  cursor: pointer;
  transition:
    background-color 120ms ease,
    color 120ms ease;
}

.ui-seg__icon {
  width: 1rem;
  height: 1rem;
  flex-shrink: 0;
}

.ui-seg__label {
  min-width: 0;
  overflow: hidden;
  text-overflow: ellipsis;
}

.ui-seg__item:hover {
  color: var(--site-text);
}

.ui-seg__item[data-state="on"] {
  background: var(--site-raised);
  color: var(--site-text);
  font-weight: 600;
  box-shadow:
    0 0 0 1px var(--site-line-strong),
    0 1px 2px rgb(0 0 0 / 0.06);
}

.ui-seg__item:focus-visible {
  outline: 2px solid var(--site-blue);
  outline-offset: 1px;
}
</style>
