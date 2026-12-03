<script setup lang="ts">
// The header is shared by the home studio and the docs, so the call to
// action always points at the other one.
const route = useRoute();
const isHome = computed(() => route.path === "/");
</script>

<template>
  <UiButton
    v-if="isHome"
    class="max-sm:!hidden"
    variant="solid"
    size="sm"
    to="/docs/global/overview"
    icon="i-tabler-book"
  >
    Docs
  </UiButton>
  <UiButton
    v-else
    class="max-sm:!hidden"
    variant="solid"
    size="sm"
    to="/"
    icon="i-tabler-player-play"
  >
    Playground
  </UiButton>
</template>
