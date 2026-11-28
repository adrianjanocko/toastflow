<script setup lang="ts">
import { markRaw, type Component } from "vue";
import type { ToastButton } from "toastflow-core";

const props = defineProps<{
  buttons: ToastButton[];
  classes: Array<string | undefined>;
  onButtonClick: (button: ToastButton, event: MouseEvent) => void;
}>();

// Components arrive inside reactive toast state; keep them raw.
function asComponent(component: object): Component {
  return markRaw(component) as Component;
}

function handleClick(button: ToastButton, event: MouseEvent) {
  props.onButtonClick(button, event);
}
</script>

<template>
  <div :class="classes">
    <button
      v-for="(button, index) in buttons"
      :key="button.id ?? index"
      type="button"
      class="tf-toast-button"
      :class="button.className"
      :aria-label="button.ariaLabel || undefined"
      @click.stop="handleClick(button, $event)"
      @pointerdown.stop
      @pointerup.stop
      @pointercancel.stop
    >
      <span v-if="typeof button.label === 'string'">{{ button.label }}</span>
      <component :is="asComponent(button.label)" v-else-if="button.label" />
      <span v-else-if="button.html" v-html="button.html"></span>
    </button>
  </div>
</template>
