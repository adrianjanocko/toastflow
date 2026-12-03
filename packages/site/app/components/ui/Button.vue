<script setup lang="ts">
import { computed } from "vue";
import { NuxtLink } from "#components";

const props = withDefaults(
  defineProps<{
    variant?: "solid" | "outline" | "ghost";
    size?: "sm" | "md" | "lg";
    icon?: string;
    trailingIcon?: string;
    to?: string;
    href?: string;
    square?: boolean;
    pressed?: boolean;
  }>(),
  {
    variant: "outline",
    size: "md",
    icon: undefined,
    trailingIcon: undefined,
    to: undefined,
    href: undefined,
    square: false,
    pressed: undefined,
  },
);

const tag = computed(() => {
  if (props.to) {
    return NuxtLink;
  }
  return props.href ? "a" : "button";
});

const linkAttrs = computed(() => {
  if (props.to) {
    return { to: props.to };
  }
  if (props.href) {
    return { href: props.href, target: "_blank", rel: "noopener" };
  }
  return { type: "button", "aria-pressed": props.pressed };
});
</script>

<template>
  <component
    :is="tag"
    v-bind="linkAttrs"
    class="ui-btn"
    :data-variant="variant"
    :data-size="size"
    :data-square="square || undefined"
  >
    <UIcon v-if="icon" :name="icon" class="ui-btn__icon" />
    <slot />
    <UIcon v-if="trailingIcon" :name="trailingIcon" class="ui-btn__icon" />
  </component>
</template>

<style>
.ui-btn {
  display: inline-flex;
  flex-shrink: 0;
  align-items: center;
  justify-content: center;
  gap: 0.4rem;
  height: 2.25rem;
  padding: 0 0.875rem;
  border: 1px solid transparent;
  border-radius: var(--site-radius-sm);
  font-size: 0.875rem;
  font-weight: 600;
  line-height: 1;
  white-space: nowrap;
  color: var(--site-text);
  cursor: pointer;
  user-select: none;
  transition:
    background-color 120ms ease,
    border-color 120ms ease,
    color 120ms ease;
}

.ui-btn:focus-visible {
  outline: 2px solid var(--site-blue);
  outline-offset: 2px;
}

.ui-btn:disabled {
  opacity: 0.45;
  cursor: not-allowed;
}

.ui-btn__icon {
  width: 1rem;
  height: 1rem;
  flex-shrink: 0;
}

.ui-btn[data-size="sm"] {
  height: 1.875rem;
  padding: 0 0.625rem;
  font-size: 0.8125rem;
}

.ui-btn[data-size="lg"] {
  height: 2.75rem;
  padding: 0 1.125rem;
  font-size: 0.9375rem;
}

.ui-btn[data-square] {
  padding: 0;
  aspect-ratio: 1;
}

.ui-btn[data-variant="solid"] {
  background: var(--site-text);
  color: var(--site-bg);
}

.ui-btn[data-variant="solid"]:hover:not(:disabled) {
  background: color-mix(in srgb, var(--site-text) 82%, var(--site-bg));
}

.ui-btn[data-variant="outline"] {
  border-color: var(--site-line-strong);
  background: var(--site-raised);
}

.ui-btn[data-variant="outline"]:hover:not(:disabled) {
  border-color: var(--site-text);
}

.ui-btn[data-variant="ghost"] {
  color: var(--site-muted);
}

.ui-btn[data-variant="ghost"]:hover:not(:disabled),
.ui-btn[aria-pressed="true"] {
  background: var(--site-surface);
  color: var(--site-text);
}
</style>
