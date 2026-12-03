<script setup lang="ts">
import { RadioGroupItem, RadioGroupRoot } from "reka-ui";
import { Toast } from "vue-toastflow";
import type { ToastType } from "toastflow-core";
import { TOAST_LOOKS, type ToastLook } from "~/data/looks";

const pg = usePlayground();
const { state } = pg;

const TYPES: { value: ToastType; label: string; icon: string }[] = [
  { value: "success", label: "Success", icon: "i-tabler-circle-check" },
  { value: "error", label: "Error", icon: "i-tabler-circle-x" },
  { value: "warning", label: "Warning", icon: "i-tabler-alert-triangle" },
  { value: "info", label: "Info", icon: "i-tabler-info-circle" },
  { value: "loading", label: "Loading", icon: "i-tabler-loader-2" },
  { value: "default", label: "Default", icon: "i-tabler-message" },
  { value: "custom", label: "Custom", icon: "i-tabler-bell" },
];

function lookChip(look: ToastLook) {
  return {
    id: `look-${look.id}`,
    type: "success" as const,
    title: look.name,
    css: look.css("success"),
    closeButton: false,
    progressBar: false,
    pauseOnHover: false,
    swipeToDismiss: false,
    duration: Infinity,
  };
}
</script>

<template>
  <section class="composer" aria-labelledby="composer-title">
    <h2 id="composer-title" class="sr-only">Compose a toast</h2>

    <StudioDescribe />

    <RadioGroupRoot
      v-model="state.look"
      aria-label="Look"
      orientation="horizontal"
      class="composer__looks"
    >
      <RadioGroupItem
        v-for="look in TOAST_LOOKS"
        :key="look.id"
        :value="look.id"
        :aria-label="`${look.name} look`"
        class="composer__look"
      >
        <span class="composer__look-toast" aria-hidden="true" inert>
          <Toast :toast="lookChip(look)" />
        </span>
        <span class="composer__look-check" aria-hidden="true">
          <UIcon name="i-tabler-check" class="size-3" />
        </span>
      </RadioGroupItem>
    </RadioGroupRoot>

    <StudioPreview />

    <div class="composer__types" role="group" aria-label="Show a toast">
      <button
        v-for="item in TYPES"
        :key="item.value"
        type="button"
        class="composer__type"
        :data-type="item.value"
        :aria-pressed="state.type === item.value"
        @click="pg.push(item.value)"
      >
        <UIcon :name="item.icon" class="size-4" />
        <span class="composer__type-label">{{ item.label }}</span>
      </button>
    </div>

    <div class="composer__actions">
      <UiButton size="sm" icon="i-tabler-player-play" @click="pg.replay()">
        {{ pg.currentFlow.value ? "Replay flow" : "Show again" }}
      </UiButton>
      <UiButton size="sm" icon="i-tabler-stack-push" @click="pg.pushBurst()">
        Show 5
      </UiButton>
      <UiButton
        size="sm"
        icon="i-tabler-refresh"
        :disabled="!pg.lastId.value"
        @click="pg.updateLast()"
      >
        Update last
      </UiButton>
      <UiButton size="sm" icon="i-tabler-x" @click="pg.dismissAll()">
        Dismiss all
      </UiButton>
      <UiButton
        v-if="state.queue"
        size="sm"
        :icon="
          pg.queuePaused.value
            ? 'i-tabler-player-play'
            : 'i-tabler-player-pause'
        "
        @click="pg.queuePaused.value ? pg.resumeQueue() : pg.pauseQueue()"
      >
        {{ pg.queuePaused.value ? "Resume queue" : "Pause queue" }}
      </UiButton>
      <p class="composer__keys" aria-label="Keyboard shortcuts">
        <span><kbd>T</kbd> show again</span>
        <span><kbd>U</kbd> update</span>
        <span><kbd>D</kbd> dismiss all</span>
        <span><kbd>R</kbd> reset</span>
      </p>
    </div>
    <p class="sr-only" aria-live="polite">{{ pg.notice.value }}</p>
  </section>
</template>

<style>
.composer {
  container-type: inline-size;
  display: grid;
  border: 1px solid var(--site-line);
  border-radius: var(--site-radius-lg);
  background: var(--site-raised);
  overflow: hidden;
}

/* Looks: one-line toasts, the toast itself is the swatch. */
.composer__looks {
  display: grid;
  grid-template-columns: repeat(3, minmax(0, 1fr));
  gap: 0.375rem;
  padding: 0.625rem;
  border-bottom: 1px solid var(--site-line);
}

@container (min-width: 52rem) {
  .composer__looks {
    grid-template-columns: repeat(6, minmax(0, 1fr));
  }
}

.composer__look {
  position: relative;
  padding: 3px;
  border-radius: calc(var(--site-radius) + 1px);
  cursor: pointer;
}

.composer__look:hover {
  background: var(--site-surface);
}

.composer__look-check {
  position: absolute;
  top: -3px;
  right: -3px;
  display: none;
  width: 1.125rem;
  height: 1.125rem;
  place-items: center;
  border: 2px solid var(--site-raised);
  border-radius: 999px;
  background: var(--site-text);
  color: var(--site-bg);
}

/* The chosen look gets a small check badge. */
.composer__look[data-state="checked"] .composer__look-check {
  display: grid;
}

.composer__look:focus-visible {
  outline: 2px solid var(--site-blue);
  outline-offset: 1px;
}

.composer__look-toast {
  display: block;
  pointer-events: none;
}

.composer__look-toast > * {
  width: 100% !important;
  max-width: 100%;
  animation: none !important;
  transform: none !important;
}

/* Same size for every chip: look css is inline, so it needs !important. */
.composer__look-toast .tf-toast {
  --tf-toast-padding: 9px 12px !important;
  --tf-toast-icon-size: 18px !important;
  --tf-toast-title-font-size: 13px !important;
  --tf-toast-title-line-height: 18px !important;
}

.composer__look-toast .tf-toast-title {
  overflow: hidden;
  text-overflow: ellipsis;
  white-space: nowrap;
}

/* Type buttons carry a light tint of their toast color. */
.composer__types {
  display: grid;
  grid-template-columns: repeat(7, minmax(0, 1fr));
  gap: 0.375rem;
  padding: 0.75rem;
  border-top: 1px solid var(--site-line);
}

.composer__type {
  --type-color: #52525b;

  display: inline-flex;
  height: 2.75rem;
  align-items: center;
  justify-content: center;
  gap: 0.375rem;
  border: 1px solid color-mix(in srgb, var(--type-color) 28%, transparent);
  border-radius: var(--site-radius-sm);
  background: color-mix(in srgb, var(--type-color) 8%, var(--site-raised));
  font-size: 0.8125rem;
  font-weight: 600;
  color: var(--type-color);
  cursor: pointer;
  transition:
    background-color 120ms ease,
    border-color 120ms ease,
    transform 80ms ease;
}

.composer__type:hover {
  background: color-mix(in srgb, var(--type-color) 15%, var(--site-raised));
}

.composer__type:active {
  transform: scale(0.96);
}

.composer__type[aria-pressed="true"] {
  border-color: var(--type-color);
}

.composer__type:focus-visible {
  outline: 2px solid var(--site-blue);
  outline-offset: 2px;
}

.composer__type[data-type="success"] {
  --type-color: #15803d;
}

.composer__type[data-type="error"] {
  --type-color: #dc2626;
}

.composer__type[data-type="warning"] {
  --type-color: #c2410c;
}

.composer__type[data-type="info"] {
  --type-color: #2563eb;
}

.composer__type[data-type="loading"] {
  --type-color: #a16207;
}

.dark .composer__type {
  --type-color: #d4d4d8;
}

.dark .composer__type[data-type="success"] {
  --type-color: #4ade80;
}

.dark .composer__type[data-type="error"] {
  --type-color: #f87171;
}

.dark .composer__type[data-type="warning"] {
  --type-color: #fb923c;
}

.dark .composer__type[data-type="info"] {
  --type-color: #60a5fa;
}

.dark .composer__type[data-type="loading"] {
  --type-color: #facc15;
}

@container (max-width: 40rem) {
  .composer__type-label {
    display: none;
  }
}

.composer__actions {
  display: flex;
  flex-wrap: wrap;
  align-items: center;
  gap: 0.375rem;
  padding: 0.75rem 1rem;
  border-top: 1px solid var(--site-line);
}

.composer__keys {
  display: flex;
  align-items: center;
  gap: 0.875rem;
  margin-left: auto;
  font-size: 0.75rem;
  color: var(--site-faint);
}

.composer__keys kbd {
  display: inline-grid;
  min-width: 1.25rem;
  height: 1.25rem;
  place-items: center;
  margin-right: 0.25rem;
  border: 1px solid var(--site-line-strong);
  border-bottom-width: 2px;
  border-radius: 4px;
  font-family: var(--font-mono);
  font-size: 0.6875rem;
  color: var(--site-muted);
}

@media (max-width: 640px) {
  .composer__looks {
    grid-auto-columns: 9.5rem;
    grid-auto-flow: column;
    grid-template-columns: none;
    overflow-x: auto;
    scroll-snap-type: x mandatory;
    scrollbar-width: none;
  }

  .composer__look {
    scroll-snap-align: start;
  }

  .composer__keys {
    display: none;
  }
}

@media (prefers-reduced-motion: reduce) {
  .composer__type,
  .composer__look {
    transition: none;
  }
}
</style>
