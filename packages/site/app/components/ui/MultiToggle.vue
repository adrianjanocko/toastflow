<script setup lang="ts" generic="T extends string">
import { ToggleGroupItem, ToggleGroupRoot } from "reka-ui";

// Several values at once, never none: the last active item stays on.
const model = defineModel<T[]>({ required: true });

defineProps<{
  options: readonly { value: T; label: string; icon: string }[];
  label: string;
}>();

function onUpdate(value: unknown) {
  if (Array.isArray(value) && value.length) {
    model.value = value as T[];
  }
}
</script>

<template>
  <ToggleGroupRoot
    type="multiple"
    :model-value="model"
    :aria-label="label"
    class="ui-seg"
    @update:model-value="onUpdate"
  >
    <ToggleGroupItem
      v-for="option in options"
      :key="option.value"
      :value="option.value"
      :aria-label="option.label"
      :title="option.label"
      class="ui-seg__item"
    >
      <UIcon :name="option.icon" class="ui-seg__icon" />
    </ToggleGroupItem>
  </ToggleGroupRoot>
</template>
