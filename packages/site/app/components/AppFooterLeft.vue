<script setup lang="ts">
const year = new Date().getFullYear();
</script>

<template>
  <p class="text-sm text-muted">
    Copyright © {{ year }}
    <a
      href="https://www.linkedin.com/in/adrianjanocko"
      target="_blank"
      rel="noopener"
      class="font-medium text-highlighted underline-offset-4 hover:underline"
      >Adrián Janočko</a
    >. Released under the MIT License.
  </p>
</template>
