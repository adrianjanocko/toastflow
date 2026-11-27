<script setup lang="ts">
import {
  AccordionContent,
  AccordionHeader,
  AccordionItem,
  AccordionTrigger,
} from "reka-ui";

defineProps<{
  value: string;
  title: string;
  icon: string;
  /** Short state summary shown while the section is collapsed. */
  summary?: string;
}>();
</script>

<template>
  <AccordionItem :value="value" class="ui-section">
    <AccordionHeader as="h3" class="ui-section__header">
      <AccordionTrigger class="ui-section__trigger">
        <UIcon :name="icon" class="ui-section__icon" />
        <span class="ui-section__title">{{ title }}</span>
        <span v-if="summary" class="ui-section__summary">{{ summary }}</span>
        <UIcon name="i-tabler-chevron-down" class="ui-section__chevron" />
      </AccordionTrigger>
    </AccordionHeader>
    <AccordionContent class="ui-section__content">
      <div class="ui-section__body">
        <slot />
      </div>
    </AccordionContent>
  </AccordionItem>
</template>

<style>
.ui-section {
  border-bottom: 1px solid var(--site-line);
}

.ui-section:last-child {
  border-bottom: 0;
}

.ui-section__trigger {
  display: flex;
  width: 100%;
  align-items: center;
  gap: 0.625rem;
  padding: 0.875rem 1rem;
  text-align: left;
  cursor: pointer;
}

.ui-section__trigger:focus-visible {
  outline: 2px solid var(--site-blue);
  outline-offset: -2px;
}

.ui-section__icon {
  width: 1.125rem;
  height: 1.125rem;
  color: var(--site-muted);
}

.ui-section__title {
  font-size: 0.9375rem;
  font-weight: 700;
  color: var(--site-text);
}

.ui-section__summary {
  min-width: 0;
  margin-left: auto;
  overflow: hidden;
  font-size: 0.8125rem;
  color: var(--site-faint);
  text-overflow: ellipsis;
  white-space: nowrap;
}

.ui-section__trigger[data-state="open"] .ui-section__summary {
  visibility: hidden;
}

.ui-section__chevron {
  width: 1rem;
  height: 1rem;
  flex-shrink: 0;
  color: var(--site-faint);
  transition: transform 150ms ease;
}

.ui-section__summary + .ui-section__chevron {
  margin-left: 0;
}

.ui-section__title + .ui-section__chevron {
  margin-left: auto;
}

.ui-section__trigger[data-state="open"] .ui-section__chevron {
  transform: rotate(180deg);
}

.ui-section__content {
  overflow: hidden;
}

.ui-section__content[data-state="open"] {
  animation: ui-section-open 180ms ease-out;
}

.ui-section__content[data-state="closed"] {
  animation: ui-section-close 150ms ease-in;
}

.ui-section__body {
  display: grid;
  gap: 0.875rem;
  padding: 0 1rem 1.125rem;
}

@keyframes ui-section-open {
  from {
    height: 0;
  }
  to {
    height: var(--reka-accordion-content-height);
  }
}

@keyframes ui-section-close {
  from {
    height: var(--reka-accordion-content-height);
  }
  to {
    height: 0;
  }
}

@media (prefers-reduced-motion: reduce) {
  .ui-section__content[data-state] {
    animation: none;
  }
  .ui-section__chevron {
    transition: none;
  }
}
</style>
