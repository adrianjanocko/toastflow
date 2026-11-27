<script setup lang="ts">
// "Ask AI" entry point with an AI gradient so the assistant is discoverable.
// `toggle` (docs header) opens/closes the panel in place; `link` (playground)
// opens it and navigates to the docs, where the shared assistant state renders
// the panel already open.
const props = withDefaults(
  defineProps<{
    mode?: "toggle" | "link";
    to?: string;
  }>(),
  {
    mode: "toggle",
    to: "/docs/global/overview",
  },
);

const { isEnabled, isStudioExpanded, toggle, open } = useAssistant();
const appConfig = useAppConfig();
const icon = computed(function () {
  return appConfig.assistant?.icons?.trigger || "i-custom-ai";
});

const label = "Ask AI";
const tooltip = computed(function () {
  return props.mode === "link"
    ? "Ask the AI assistant in the docs"
    : "Ask the AI assistant";
});

async function onClick() {
  if (props.mode === "toggle") {
    toggle();
    return;
  }
  open();
  await navigateTo(props.to);
}
</script>

<template>
  <UTooltip v-if="isEnabled && !isStudioExpanded" :text="tooltip">
    <button
      type="button"
      class="tf-ask-ai"
      :aria-label="tooltip"
      @click="onClick"
    >
      <UIcon :name="icon" class="tf-ask-ai__icon size-4" />
      <span class="tf-ask-ai__label">{{ label }}</span>
    </button>
  </UTooltip>
</template>

<style>
.tf-ask-ai {
  --tf-ai-gradient: linear-gradient(
    120deg,
    #0ea5e9 0%,
    #8b5cf6 50%,
    #ec4899 100%
  );
  position: relative;
  display: inline-flex;
  height: 2rem;
  align-items: center;
  gap: 0.375rem;
  border-radius: 9999px;
  padding: 0 0.75rem;
  font-size: 0.8125rem;
  font-weight: 600;
  cursor: pointer;
  isolation: isolate;
}

/* Gradient ring: masked border so the button stays transparent inside. */
.tf-ask-ai::before {
  content: "";
  position: absolute;
  inset: 0;
  z-index: -1;
  border-radius: inherit;
  padding: 1px;
  background: var(--tf-ai-gradient);
  -webkit-mask:
    linear-gradient(#000 0 0) content-box,
    linear-gradient(#000 0 0);
  -webkit-mask-composite: xor;
  mask-composite: exclude;
  opacity: 0.7;
  transition: opacity 150ms ease;
}

.tf-ask-ai:hover::before,
.tf-ask-ai:focus-visible::before {
  opacity: 1;
}

.tf-ask-ai:focus-visible {
  outline: 2px solid #8b5cf6;
  outline-offset: 2px;
}

/* CSS-mode icons paint via a mask over their background. */
.tf-ask-ai__icon {
  background-image: var(--tf-ai-gradient);
}

.tf-ask-ai__label {
  background-image: var(--tf-ai-gradient);
  background-clip: text;
  -webkit-background-clip: text;
  color: transparent;
}

@media (prefers-reduced-motion: reduce) {
  .tf-ask-ai::before {
    transition: none;
  }
}
</style>
