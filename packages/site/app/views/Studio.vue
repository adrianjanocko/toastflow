<script setup lang="ts">
import { onBeforeUnmount, onMounted, ref } from "vue";

providePlayground();

// Side panels may grow to twice the height of the middle column, then scroll.
const main = ref<HTMLElement | null>(null);
const sideCap = ref<string | undefined>(undefined);
let observer: ResizeObserver | undefined;

onMounted(() => {
  if (!main.value || typeof ResizeObserver === "undefined") {
    return;
  }
  observer = new ResizeObserver(([entry]) => {
    if (entry) {
      sideCap.value = `${Math.round(entry.contentRect.height * 2)}px`;
    }
  });
  observer.observe(main.value);
});

onBeforeUnmount(() => observer?.disconnect());
</script>

<template>
  <div class="studio" :style="{ '--studio-side-cap': sideCap }">
    <StudioControls class="studio__controls" />
    <div ref="main" class="studio__main">
      <StudioComposer />
      <StudioScenarios />
    </div>
    <StudioCode class="studio__code" />
  </div>
</template>

<style>
.studio {
  --studio-sticky-top: calc(var(--ui-header-height, 4rem) + 1rem);
  --studio-panel-height: calc(100vh - var(--studio-sticky-top) - 1rem);

  display: grid;
  gap: 1rem;
  grid-template-areas:
    "main"
    "code"
    "controls";
}

.studio__controls {
  grid-area: controls;
}

.studio__main {
  display: grid;
  min-width: 0;
  align-content: start;
  gap: 1.75rem;
  grid-area: main;
}

.studio__code {
  grid-area: code;
  max-height: min(32rem, var(--studio-side-cap, 32rem));
}

@media (min-width: 1024px) {
  .studio {
    grid-template-columns: 18rem minmax(0, 1fr);
    grid-template-areas:
      "controls main"
      "controls code";
    align-items: start;
  }

  .studio__controls {
    position: sticky;
    top: var(--studio-sticky-top);
    max-height: min(
      var(--studio-panel-height),
      var(--studio-side-cap, var(--studio-panel-height))
    );
  }
}

@media (min-width: 1360px) {
  .studio {
    grid-template-columns: 17.5rem minmax(0, 1fr) 23rem;
    grid-template-areas: "controls main code";
  }

  .studio__code {
    position: sticky;
    top: var(--studio-sticky-top);
    max-height: min(
      var(--studio-panel-height),
      var(--studio-side-cap, var(--studio-panel-height))
    );
  }
}
</style>
