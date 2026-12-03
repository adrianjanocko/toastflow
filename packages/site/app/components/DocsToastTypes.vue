<script setup lang="ts">
import { toast } from "vue-toastflow";
import type { ToastType } from "toastflow-core";

// The seven types as cards; clicking one shows a real toast of that type.
type TypeCard = {
  type: ToastType;
  icon: string;
  text: string;
};

const TYPES: TypeCard[] = [
  {
    type: "default",
    icon: "i-tabler-message",
    text: "Neutral notification without a specific meaning.",
  },
  {
    type: "loading",
    icon: "i-tabler-loader-2",
    text: "Async work in progress. No progress bar, stays until it settles.",
  },
  {
    type: "success",
    icon: "i-tabler-circle-check",
    text: "Positive outcome confirmation.",
  },
  {
    type: "error",
    icon: "i-tabler-circle-x",
    text: "Failure or critical issue.",
  },
  {
    type: "info",
    icon: "i-tabler-info-circle",
    text: "Informational message.",
  },
  {
    type: "warning",
    icon: "i-tabler-alert-triangle",
    text: "Warning that requires attention.",
  },
  {
    type: "custom",
    icon: "i-tabler-sparkles",
    text: "No preset colors. Style it with theme or css for branded toasts.",
  },
];

// Example brand palette so "custom" shows what it is for.
const BRAND_CSS = {
  bg: "#f5f3ff",
  borderColor: "#ddd6fe",
  titleColor: "#4c1d95",
  descriptionColor: "#6d28d9",
  iconColor: "#7c3aed",
  progressBarBg: "#7c3aed",
  progressBg: "#ede9fe",
  closeBg: "#f5f3ff",
  closeColor: "#6d28d9",
  closeBorderColor: "#ddd6fe",
};

function show(card: TypeCard) {
  if (card.type === "loading") {
    toast.loading(new Promise((resolve) => setTimeout(resolve, 1800)), {
      loading: { title: "Saving…", description: "This is a loading toast." },
      success: () => ({
        title: "Saved",
        description: "It settled into success.",
      }),
      error: () => ({ title: "Could not save" }),
    });
    return;
  }
  toast.show({
    type: card.type,
    title: `${card.type[0]!.toUpperCase()}${card.type.slice(1)} toast`,
    description: card.text,
    ...(card.type === "custom" && { css: BRAND_CSS }),
  });
}
</script>

<template>
  <div class="docs-types">
    <button
      v-for="card in TYPES"
      :key="card.type"
      type="button"
      class="docs-types__card"
      :data-type="card.type"
      @click="show(card)"
    >
      <UIcon :name="card.icon" class="docs-types__icon" />
      <span class="docs-types__name">{{ card.type }}</span>
      <span class="docs-types__text">{{ card.text }}</span>
      <span class="docs-types__show">
        <UIcon name="i-tabler-player-play" class="size-3.5" /> Show
      </span>
    </button>
  </div>
</template>

<style>
.docs-types {
  display: grid;
  grid-template-columns: repeat(auto-fill, minmax(14rem, 1fr));
  gap: 0.75rem;
  margin: 1.25rem 0;
}

.docs-types__card {
  --type-color: var(--site-muted);

  position: relative;
  display: grid;
  align-content: start;
  gap: 0.375rem;
  padding: 1.125rem 1.25rem;
  border: 1px solid var(--site-line);
  border-radius: var(--site-radius-lg);
  background: var(--site-raised);
  text-align: left;
  cursor: pointer;
  transition: border-color 120ms ease;
}

.docs-types__card:hover {
  border-color: var(--site-line-strong);
}

.docs-types__card:focus-visible {
  outline: 2px solid var(--site-blue);
  outline-offset: 2px;
}

.docs-types__icon {
  width: 1.375rem;
  height: 1.375rem;
  color: var(--type-color);
}

.docs-types__name {
  font-weight: 700;
  color: var(--site-text);
}

.docs-types__text {
  font-size: 0.9375rem;
  line-height: 1.5;
  color: var(--site-muted);
}

.docs-types__show {
  position: absolute;
  top: 1rem;
  right: 1rem;
  display: inline-flex;
  align-items: center;
  gap: 0.25rem;
  font-size: 0.75rem;
  font-weight: 600;
  color: var(--site-faint);
  transition: color 120ms ease;
}

.docs-types__card:hover .docs-types__show {
  color: var(--site-text);
}

.docs-types__card[data-type="success"] {
  --type-color: #16a34a;
}

.docs-types__card[data-type="error"] {
  --type-color: #dc2626;
}

.docs-types__card[data-type="warning"] {
  --type-color: #d97706;
}

.docs-types__card[data-type="info"] {
  --type-color: #2563eb;
}

.docs-types__card[data-type="loading"] {
  --type-color: #ca8a04;
}

.docs-types__card[data-type="custom"] {
  --type-color: #7c3aed;
}

.dark .docs-types__card[data-type="success"] {
  --type-color: #4ade80;
}

.dark .docs-types__card[data-type="error"] {
  --type-color: #f87171;
}

.dark .docs-types__card[data-type="warning"] {
  --type-color: #fbbf24;
}

.dark .docs-types__card[data-type="info"] {
  --type-color: #60a5fa;
}

.dark .docs-types__card[data-type="loading"] {
  --type-color: #facc15;
}

.dark .docs-types__card[data-type="custom"] {
  --type-color: #a78bfa;
}
</style>
