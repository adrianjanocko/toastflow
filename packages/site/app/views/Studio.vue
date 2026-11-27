<script setup lang="ts">
providePlayground();
</script>

<template>
  <div class="studio">
    <StudioControls class="studio__controls" />
    <div class="studio__main">
      <StudioComposer />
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
  max-height: 32rem;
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
    max-height: var(--studio-panel-height);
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
    max-height: var(--studio-panel-height);
  }
}
</style>
