<script setup lang="ts">
import { useId } from "vue";
import { Label, SwitchRoot, SwitchThumb } from "reka-ui";

const model = defineModel<boolean>({ required: true });

defineProps<{
  label: string;
  hint?: string;
}>();

const id = useId();
</script>

<template>
  <div class="ui-switch-row">
    <Label :for="id" class="ui-switch-row__label">
      {{ label }}
      <UiHint v-if="hint" :text="hint" />
    </Label>
    <SwitchRoot :id="id" v-model="model" class="ui-switch">
      <SwitchThumb class="ui-switch__thumb" />
    </SwitchRoot>
  </div>
</template>

<style>
.ui-switch-row {
  display: flex;
  align-items: center;
  justify-content: space-between;
  gap: 0.75rem;
  min-height: 2rem;
}

.ui-switch-row__label {
  display: inline-flex;
  align-items: center;
  gap: 0.3rem;
  font-size: 0.875rem;
  color: var(--site-text);
  cursor: pointer;
}

.ui-switch {
  position: relative;
  flex-shrink: 0;
  width: 2.25rem;
  height: 1.25rem;
  border-radius: 999px;
  background: var(--site-line-strong);
  cursor: pointer;
  transition: background-color 150ms ease;
}

.ui-switch[data-state="checked"] {
  background: var(--site-blue);
}

.ui-switch:focus-visible {
  outline: 2px solid var(--site-blue);
  outline-offset: 2px;
}

.ui-switch__thumb {
  display: block;
  width: 1rem;
  height: 1rem;
  border-radius: 999px;
  background: #fff;
  box-shadow: 0 1px 2px rgb(0 0 0 / 0.25);
  transform: translateX(2px);
  transition: transform 150ms ease;
}

.ui-switch__thumb[data-state="checked"] {
  transform: translateX(18px);
}

@media (prefers-reduced-motion: reduce) {
  .ui-switch,
  .ui-switch__thumb {
    transition: none;
  }
}
</style>
