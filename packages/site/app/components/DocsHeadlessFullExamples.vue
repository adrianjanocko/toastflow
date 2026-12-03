<script setup lang="ts">
import { headlessFiles } from "@/data/repl-examples";
import { headlessExampleMeta } from "@/data/repl-example-meta";
</script>

<template>
  <ToastflowRepl
    :files="headlessFiles"
    main-file="main.ts"
    layout="vertical"
    :title="headlessExampleMeta.title"
    :description="headlessExampleMeta.description"
    :height="headlessExampleMeta.height"
  />
</template>
