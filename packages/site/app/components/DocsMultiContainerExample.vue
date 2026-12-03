<script setup lang="ts">
import { multiContainerFiles } from "@/data/repl-examples";
import { multiContainerExampleMeta } from "@/data/repl-example-meta";
</script>

<template>
  <ToastflowRepl
    :files="multiContainerFiles"
    main-file="main.ts"
    layout="vertical"
    :title="multiContainerExampleMeta.title"
    :description="multiContainerExampleMeta.description"
    :height="multiContainerExampleMeta.height"
  />
</template>
