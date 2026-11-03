<script setup lang="ts">
defineProps<{
  text: string;
}>();
</script>

<template>
  <h2
    class="mb-3 flex items-center justify-between gap-2 text-[0.7rem] font-semibold uppercase tracking-[0.18em] text-slate-400 dark:text-slate-500"
  >
    {{ text }}
    <slot></slot>
  </h2>
</template>
