<script setup lang="ts">
import { nextTick, onBeforeUnmount, onMounted, ref, watch } from "vue";
import {
  RadioGroupItem,
  RadioGroupRoot,
  PopoverArrow,
  PopoverContent,
  PopoverPortal,
  PopoverRoot,
  PopoverTrigger,
} from "reka-ui";
import { Toast, ToastContainer } from "vue-toastflow";
import type { ToastAlignment } from "vue-toastflow";
import type { ToastPosition, ToastType } from "toastflow-core";
import { POSITIONS } from "~/composables/usePlayground";

type Part =
  | "card"
  | "icon"
  | "title"
  | "description"
  | "close"
  | "buttons"
  | "timestamp"
  | "progress";
type Hotspot = {
  part: Part;
  label: string;
  style: { left: string; top: string; width: string; height: string };
};

const pg = usePlayground();
const { state } = pg;

const PARTS: { part: Part; selector: string; label: string }[] = [
  { part: "card", selector: ".tf-toast-surface", label: "Card" },
  { part: "icon", selector: ".tf-toast-icon", label: "Icon" },
  { part: "title", selector: ".tf-toast-title", label: "Title" },
  { part: "description", selector: ".tf-toast-description", label: "Text" },
  { part: "close", selector: ".tf-toast-close", label: "Close button" },
  { part: "buttons", selector: ".tf-toast-actions", label: "Buttons" },
  { part: "timestamp", selector: ".tf-toast-created-at", label: "Timestamp" },
  { part: "progress", selector: ".tf-toast-progress", label: "Progress bar" },
];

const PROGRESS_DIRECTIONS = [
  { value: "right-to-left", label: "To the left" },
  { value: "left-to-right", label: "To the right" },
] as const;

const BUTTON_LAYOUTS = [
  { value: "row", label: "Row" },
  { value: "column", label: "Column" },
] as const;

const CREATED_AT = [
  { value: "locale", label: "Default" },
  { value: "time", label: "Time" },
  { value: "datetime", label: "Date" },
] as const;

const ALIGNMENTS: { value: ToastAlignment; label: string; icon: string }[] = [
  { value: "left", label: "Left", icon: "i-tabler-align-left" },
  { value: "right", label: "Right", icon: "i-tabler-align-right" },
];

const TYPES: { value: ToastType; label: string; icon: string }[] = [
  { value: "success", label: "Success", icon: "i-tabler-circle-check" },
  { value: "error", label: "Error", icon: "i-tabler-circle-x" },
  { value: "warning", label: "Warning", icon: "i-tabler-alert-triangle" },
  { value: "info", label: "Info", icon: "i-tabler-info-circle" },
  { value: "loading", label: "Loading", icon: "i-tabler-loader-2" },
  { value: "default", label: "Default", icon: "i-tabler-message" },
  { value: "custom", label: "Custom", icon: "i-tabler-bell" },
];

function positionLabel(position: ToastPosition) {
  const [row, column] = position.split("-");
  return `${row === "top" ? "Top" : "Bottom"} ${column}`;
}

const holder = ref<HTMLElement | null>(null);
const hotspots = ref<Hotspot[]>([]);
const holderHeight = ref(0);
let observer: ResizeObserver | undefined;

// Hotspots sit over the rendered preview parts; positions are relative to
// the holder, which moves with the toast, so only content changes matter.
function measure() {
  const root = holder.value;
  if (!root) {
    return;
  }
  const base = root.getBoundingClientRect();
  holderHeight.value = base.height;
  const next: Hotspot[] = [];
  for (const { part, selector, label } of PARTS) {
    const el = root.querySelector(selector);
    if (!el) {
      continue;
    }
    const rect = el.getBoundingClientRect();
    if (!rect.width || !rect.height) {
      continue;
    }
    next.push({
      part,
      label,
      style: {
        left: `${rect.left - base.left}px`,
        top: `${rect.top - base.top}px`,
        width: `${rect.width}px`,
        height: `${rect.height}px`,
      },
    });
  }
  hotspots.value = next;
}

onMounted(() => {
  measure();
  if (holder.value && typeof ResizeObserver !== "undefined") {
    observer = new ResizeObserver(measure);
    observer.observe(holder.value);
  }
});

onBeforeUnmount(() => observer?.disconnect());

watch(
  () => pg.previewToast.value,
  () => nextTick(measure),
  { deep: true },
);
</script>

<template>
  <div
    class="preview"
    :data-position="state.position"
    :style="{ minHeight: `max(18rem, ${holderHeight + 150}px)` }"
  >
    <!-- Position: the frame is the screen; its top and bottom edges hold the
         six spots, the active one sits right above or below the toast. -->
    <RadioGroupRoot
      v-model="state.position"
      aria-label="Position"
      class="preview__edges"
    >
      <RadioGroupItem
        v-for="position in POSITIONS"
        :key="position"
        :value="position"
        :aria-label="positionLabel(position)"
        :title="positionLabel(position)"
        class="preview__edge"
        :data-spot="position"
      />
    </RadioGroupRoot>

    <!-- A second, named container scoped to this frame: `contain: layout`
         makes the frame the box its fixed-position root fills. -->
    <div class="preview__panel" aria-label="Panel container">
      <ToastContainer id="panel" />
    </div>

    <p v-if="state.containerId === 'panel'" class="preview__hint">
      <UIcon name="i-tabler-layout-board" class="size-4" />
      Toasts now render in this panel (containerId: panel)
    </p>
    <p v-else class="preview__hint">
      <UIcon name="i-tabler-hand-click" class="size-4" />
      Click any part of the toast to change it
    </p>

    <div
      v-show="state.containerId !== 'panel'"
      ref="holder"
      class="preview__holder"
      :style="{
        '--preview-width':
          typeof state.width === 'number' ? `${state.width}px` : state.width,
      }"
    >
      <div class="preview__toast" aria-hidden="true" inert>
        <Toast :toast="pg.previewToast.value" />
      </div>

      <PopoverRoot v-for="spot in hotspots" :key="spot.part">
        <PopoverTrigger as-child>
          <button
            type="button"
            class="preview__spot"
            :data-part="spot.part"
            :style="spot.style"
            :aria-label="`Edit ${spot.label.toLowerCase()}`"
          >
            <span class="preview__spot-label">{{ spot.label }}</span>
          </button>
        </PopoverTrigger>
        <PopoverPortal>
          <PopoverContent
            class="preview__popover"
            :side="spot.part === 'card' ? 'bottom' : 'top'"
            :side-offset="8"
            :collision-padding="12"
          >
            <template v-if="spot.part === 'card'">
              <UiField v-model="state.width" label="Width" input="length" />
              <UiField label="Text alignment">
                <UiSegmented
                  v-model="state.alignment"
                  :options="ALIGNMENTS"
                  label="Text alignment"
                />
              </UiField>
              <UiSwitch v-model="state.showIcon" label="Icon" />
              <UiSwitch v-model="state.closeButton" label="Close button" />
              <UiSwitch v-model="state.showCreatedAt" label="Timestamp" />
              <StudioCssFields group="card" />
            </template>

            <template v-else-if="spot.part === 'icon'">
              <UiField label="Type">
                <UiSegmented
                  v-model="state.type"
                  :options="TYPES"
                  label="Type"
                  icon-only
                />
              </UiField>
              <UiSwitch v-model="state.showIcon" label="Show icon" />
              <UiField
                v-if="state.showIcon"
                v-model="state.icon"
                label="Custom icon"
                input="text"
                placeholder="e.g. 🎄"
              />
              <StudioCssFields group="icon" />
            </template>

            <template v-else-if="spot.part === 'title'">
              <UiField
                v-model="state.title"
                label="Title"
                input="text"
                placeholder="Default for the type"
              />
              <UiSwitch
                v-model="state.fallbackTitle"
                label="Default title when empty"
              />
              <StudioCssFields group="title" />
            </template>

            <template v-else-if="spot.part === 'description'">
              <UiField label="Description">
                <template #default="{ id }">
                  <textarea
                    :id="id"
                    v-model="state.description"
                    rows="3"
                    class="ui-input"
                    placeholder="Default for the type"
                  />
                </template>
              </UiField>
              <UiSwitch
                v-model="state.fallbackDescription"
                label="Default text when empty"
              />
              <UiSwitch v-model="state.supportHtml" label="Render HTML" />
              <StudioCssFields group="description" />
            </template>

            <template v-else-if="spot.part === 'buttons'">
              <UiField label="Direction">
                <UiSegmented
                  v-model="state.buttonsLayout"
                  :options="BUTTON_LAYOUTS"
                  label="Direction"
                />
              </UiField>
              <div class="preview__popover-row">
                <UiField
                  v-model="state.buttonsGap"
                  label="Gap"
                  input="length"
                  placeholder="5"
                />
                <UiField
                  v-model="state.buttonsContentGap"
                  label="Gap to text"
                  input="length"
                  placeholder="5"
                />
              </div>
              <StudioCssFields group="buttons" />
              <p class="preview__popover-note">
                Labels and actions live in Options, under Buttons.
              </p>
            </template>

            <template v-else-if="spot.part === 'progress'">
              <UiField
                v-model="state.duration"
                label="Duration (ms)"
                input="number"
                :min="0"
              />
              <UiField label="Progress runs">
                <UiSegmented
                  v-model="state.progressAlignment"
                  :options="PROGRESS_DIRECTIONS"
                  label="Progress runs"
                />
              </UiField>
              <UiSwitch v-model="state.progressBar" label="Show progress bar" />
              <StudioCssFields group="progress" />
            </template>

            <template v-else-if="spot.part === 'timestamp'">
              <UiField label="Format">
                <UiSegmented
                  v-model="state.createdAtFormat"
                  :options="CREATED_AT"
                  label="Format"
                />
              </UiField>
              <UiSwitch v-model="state.showCreatedAt" label="Show timestamp" />
              <StudioCssFields group="timestamp" />
            </template>

            <template v-else>
              <UiSwitch v-model="state.closeButton" label="Close button" />
              <UiSwitch v-model="state.closeOnClick" label="Close on click" />
              <UiSwitch
                v-model="state.swipeToDismiss"
                label="Swipe to dismiss"
              />
              <StudioCssFields group="close" />
            </template>

            <PopoverArrow
              class="preview__popover-arrow"
              :width="12"
              :height="6"
            />
          </PopoverContent>
        </PopoverPortal>
      </PopoverRoot>
    </div>
  </div>
</template>

<style>
.preview {
  position: relative;
  min-height: 17rem;
  background:
    radial-gradient(circle at 1px 1px, var(--site-line) 1px, transparent 0) 0
      0 / 16px 16px,
    var(--site-surface);
  overflow: hidden;
}

.preview__edges {
  position: absolute;
  inset: 0;
  pointer-events: none;
}

.preview__edge {
  --edge-inset: 1.25rem;
  --edge-gap: 0.5rem;

  position: absolute;
  width: calc((100% - 2 * var(--edge-inset) - 2 * var(--edge-gap)) / 3);
  height: 1.5rem;
  pointer-events: auto;
  cursor: pointer;
}

.preview__edge::after {
  content: "";
  position: absolute;
  right: 0;
  left: 0;
  height: 4px;
  border-radius: 999px;
  background: var(--site-line);
  transition: background-color 150ms ease;
}

.preview__edge[data-spot^="top"] {
  top: 0.25rem;
}

.preview__edge[data-spot^="top"]::after {
  top: 0.5rem;
}

.preview__edge[data-spot^="bottom"] {
  bottom: 0.25rem;
}

.preview__edge[data-spot^="bottom"]::after {
  bottom: 0.5rem;
}

.preview__edge[data-spot$="left"] {
  left: var(--edge-inset);
}

.preview__edge[data-spot$="center"] {
  left: 50%;
  transform: translateX(-50%);
}

.preview__edge[data-spot$="right"] {
  right: var(--edge-inset);
}

.preview__edge:hover::after {
  background: var(--site-faint);
}

.preview__edge[data-state="checked"]::after {
  background: var(--site-text);
}

.preview__edge:focus-visible {
  outline: 2px solid var(--site-blue);
  outline-offset: -2px;
  border-radius: 6px;
}

/* The hint sits on the side of the frame the toast is not on. */
.preview__panel {
  position: absolute;
  inset: 0;
  z-index: 2;
  contain: layout paint;
  pointer-events: none;
}

.preview__hint {
  position: absolute;
  bottom: 2.25rem;
  left: 50%;
  display: inline-flex;
  align-items: center;
  gap: 0.375rem;
  font-size: 0.8125rem;
  color: var(--site-faint);
  white-space: nowrap;
  transform: translateX(-50%);
}

/* The toast travels inside the frame to the chosen position. */
.preview[data-position^="bottom"] .preview__hint {
  top: 2.25rem;
  bottom: auto;
}

.preview__holder {
  --preview-inset: 1.25rem;

  position: absolute;
  top: 2.25rem;
  left: 50%;
  width: min(
    var(--preview-width, 350px),
    calc(100% - 2 * var(--preview-inset))
  );
  transform: translate(-50%, 0);
  transition:
    top 280ms cubic-bezier(0.22, 1, 0.36, 1),
    left 280ms cubic-bezier(0.22, 1, 0.36, 1),
    transform 280ms cubic-bezier(0.22, 1, 0.36, 1);
}

.preview[data-position$="left"] .preview__holder {
  left: var(--preview-inset);
  transform: translate(0, 0);
}

.preview[data-position$="right"] .preview__holder {
  left: calc(100% - var(--preview-inset));
  transform: translate(-100%, 0);
}

.preview[data-position^="bottom"] .preview__holder {
  top: calc(100% - 2.25rem);
}

.preview[data-position="bottom-left"] .preview__holder {
  transform: translate(0, -100%);
}

.preview[data-position="bottom-center"] .preview__holder {
  transform: translate(-50%, -100%);
}

.preview[data-position="bottom-right"] .preview__holder {
  transform: translate(-100%, -100%);
}

.preview__toast {
  pointer-events: none;
}

.preview__toast > * {
  width: 100% !important;
  max-width: 100%;
  animation: none !important;
  transform: none !important;
}

/* Frozen at 70% so the bar and the track under it can both be styled. */
.preview__toast .tf-toast-progress-bar {
  animation: none !important;
  transform: scaleX(0.7);
}

.preview__spot {
  position: absolute;
  z-index: 1;
  border-radius: 6px;
  cursor: pointer;
}

.preview__spot[data-part="card"] {
  z-index: 0;
  border-radius: var(--tf-toast-border-radius, 12px);
}

.preview__spot:hover,
.preview__spot:focus-visible,
.preview__spot[data-state="open"] {
  outline: 1.5px dashed var(--site-blue);
  outline-offset: 3px;
}

.preview__spot-label {
  position: absolute;
  bottom: calc(100% + 6px);
  left: -3px;
  padding: 1px 6px;
  border-radius: 4px;
  background: var(--site-blue);
  font-size: 0.6875rem;
  font-weight: 600;
  color: #fff;
  white-space: nowrap;
  opacity: 0;
  pointer-events: none;
  transition: opacity 100ms ease;
}

.preview__spot[data-part="card"] .preview__spot-label,
.preview__spot[data-part="progress"] .preview__spot-label {
  top: calc(100% + 6px);
  bottom: auto;
}

.preview__spot:hover .preview__spot-label,
.preview__spot:focus-visible .preview__spot-label,
.preview__spot[data-state="open"] .preview__spot-label {
  opacity: 1;
}

.preview__popover {
  z-index: 60;
  display: grid;
  width: 19rem;
  max-height: min(32rem, var(--reka-popover-content-available-height));
  overflow-y: auto;
  gap: 0.75rem;
  padding: 0.875rem;
  border: 1px solid var(--site-line);
  border-radius: var(--site-radius);
  background: var(--site-raised);
  box-shadow: 0 12px 32px rgb(0 0 0 / 0.18);
  color: var(--site-text);
}

.preview__popover-note {
  font-size: 0.75rem;
  color: var(--site-muted);
}

.preview__popover-row {
  display: grid;
  grid-template-columns: repeat(2, minmax(0, 1fr));
  gap: 0.5rem;
}

.preview__popover-arrow {
  fill: var(--site-raised);
  stroke: var(--site-line);
}

@media (prefers-reduced-motion: reduce) {
  .preview__holder,
  .preview__spot-label {
    transition: none;
  }
}
</style>
