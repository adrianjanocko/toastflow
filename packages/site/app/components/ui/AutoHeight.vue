<script setup lang="ts">
import { onBeforeUnmount, onMounted, ref } from "vue";

// Animates its own height to follow the content instead of jumping.
const inner = ref<HTMLElement | null>(null);
const height = ref<string | undefined>(undefined);
let observer: ResizeObserver | undefined;

onMounted(() => {
  if (!inner.value || typeof ResizeObserver === "undefined") {
    return;
  }
  observer = new ResizeObserver(([entry]) => {
    if (entry) {
      height.value = `${entry.contentRect.height}px`;
    }
  });
  observer.observe(inner.value);
});

onBeforeUnmount(() => observer?.disconnect());
</script>

<template>
  <div class="ui-auto-height" :style="{ height }">
    <div ref="inner">
      <slot />
    </div>
  </div>
</template>

<style>
.ui-auto-height {
  overflow: hidden;
  /* Same timing as the options accordion. */
  transition: height 180ms ease-out;
}

@media (prefers-reduced-motion: reduce) {
  .ui-auto-height {
    transition: none;
  }
}
</style>
