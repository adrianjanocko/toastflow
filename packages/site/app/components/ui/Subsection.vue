<script setup lang="ts">
import {
  CollapsibleContent,
  CollapsibleRoot,
  CollapsibleTrigger,
} from "reka-ui";

defineProps<{
  title: string;
  /** How many values are set inside; shown while collapsed. */
  count?: number;
}>();

const open = defineModel<boolean>("open", { default: false });
</script>

<template>
  <CollapsibleRoot v-model:open="open" class="ui-sub">
    <CollapsibleTrigger class="ui-sub__trigger">
      <UIcon name="i-tabler-chevron-right" class="ui-sub__chevron" />
      <span class="ui-sub__title">{{ title }}</span>
      <span v-if="count" class="ui-sub__count">{{ count }} set</span>
    </CollapsibleTrigger>
    <CollapsibleContent class="ui-sub__content">
      <div class="ui-sub__body">
        <slot />
      </div>
    </CollapsibleContent>
  </CollapsibleRoot>
</template>

<style>
.ui-sub {
  border: 1px solid var(--site-line);
  border-radius: var(--site-radius-sm);
}

.ui-sub__trigger {
  display: flex;
  width: 100%;
  align-items: center;
  gap: 0.375rem;
  padding: 0.5rem 0.625rem;
  font-size: 0.8125rem;
  font-weight: 600;
  text-align: left;
}

.ui-sub__trigger:focus-visible {
  outline: 2px solid var(--site-blue);
  outline-offset: -2px;
  border-radius: var(--site-radius-sm);
}

.ui-sub__chevron {
  width: 0.875rem;
  height: 0.875rem;
  flex-shrink: 0;
  color: var(--site-faint);
  transition: transform 150ms ease;
}

.ui-sub__trigger[data-state="open"] .ui-sub__chevron {
  transform: rotate(90deg);
}

.ui-sub__count {
  margin-left: auto;
  font-size: 0.75rem;
  font-weight: 500;
  color: var(--site-faint);
}

.ui-sub__content {
  overflow: hidden;
}

.ui-sub__content[data-state="open"] {
  animation: ui-sub-open 180ms ease-out;
}

.ui-sub__content[data-state="closed"] {
  animation: ui-sub-close 150ms ease-in;
}

.ui-sub__body {
  display: grid;
  gap: 0.625rem;
  padding: 0.25rem 0.625rem 0.75rem;
}

@keyframes ui-sub-open {
  from {
    height: 0;
  }
  to {
    height: var(--reka-collapsible-content-height);
  }
}

@keyframes ui-sub-close {
  from {
    height: var(--reka-collapsible-content-height);
  }
  to {
    height: 0;
  }
}

@media (prefers-reduced-motion: reduce) {
  .ui-sub__content[data-state] {
    animation: none;
  }
  .ui-sub__chevron {
    transition: none;
  }
}
</style>
