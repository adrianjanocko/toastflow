<script setup lang="ts">
import {
  TooltipArrow,
  TooltipContent,
  TooltipPortal,
  TooltipRoot,
  TooltipTrigger,
} from "reka-ui";

defineProps<{
  text: string;
}>();
</script>

<template>
  <TooltipRoot :delay-duration="150">
    <TooltipTrigger as-child>
      <button type="button" class="ui-hint" :aria-label="text" @click.prevent>
        <UIcon name="i-tabler-help-circle" class="size-3.5" />
      </button>
    </TooltipTrigger>
    <TooltipPortal>
      <TooltipContent :side-offset="6" class="ui-tooltip" side="top">
        {{ text }}
        <TooltipArrow class="ui-tooltip__arrow" :width="10" :height="5" />
      </TooltipContent>
    </TooltipPortal>
  </TooltipRoot>
</template>

<style>
.ui-hint {
  display: inline-flex;
  flex-shrink: 0;
  color: var(--site-faint);
  cursor: help;
}

.ui-hint:hover,
.ui-hint:focus-visible {
  color: var(--site-text);
}

.ui-tooltip {
  z-index: 60;
  max-width: 16rem;
  padding: 0.4rem 0.6rem;
  border-radius: 6px;
  background: var(--site-text);
  color: var(--site-bg);
  font-size: 0.75rem;
  line-height: 1.4;
}

.ui-tooltip__arrow {
  fill: var(--site-text);
}
</style>
