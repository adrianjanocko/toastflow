<script setup lang="ts">
import { computed, ref, watch } from "vue";
import { AccordionRoot } from "reka-ui";
import type {
  PauseStrategy,
  ToastButtonsAlignment,
  ToastButtonsLayout,
  ToastOrder,
  ToastSwipeDirection,
} from "toastflow-core";
import type { ToastAlignment, ToastProgressAlignment } from "vue-toastflow";

const pg = usePlayground();
const { state } = pg;

// Collapsed by default. A shared link opens the sections it changed.
const open = ref<string[]>([]);

const SECTION_KEYS: Record<string, readonly string[]> = {
  timing: [
    "duration",
    "progressBar",
    "progressAlignment",
    "pauseOnHover",
    "pauseStrategy",
  ],
  behavior: [
    "closeButton",
    "closeOnClick",
    "swipeToDismiss",
    "swipeDirection",
    "showIcon",
    "showCreatedAt",
  ],
  stack: [
    "maxVisible",
    "queue",
    "order",
    "preventDuplicates",
    "overflowScroll",
  ],
  layout: ["alignment", "width", "offset", "gap", "zIndex"],
  content: [
    "title",
    "description",
    "fallbackTitle",
    "fallbackDescription",
    "supportHtml",
    "simulateFailure",
  ],
  style: ["accentColor", "bg", "theme"],
  buttons: ["enableButtons"],
  hooks: ["useOnMount", "useOnClick", "useOnClose", "useOnUnmount"],
};

watch(pg.sharedFromLink, (shared) => {
  if (!shared) {
    return;
  }
  const changed = pg.changedKeys() as Set<string>;
  open.value = Object.keys(SECTION_KEYS).filter((section) =>
    SECTION_KEYS[section]!.some((key) => changed.has(key)),
  );
});

const DURATIONS = [
  { value: 2000, label: "2s" },
  { value: 5000, label: "5s" },
  { value: 10000, label: "10s" },
  { value: 0, label: "Never" },
] as const;

const MAX_VISIBLE = [
  { value: 1, label: "1" },
  { value: 3, label: "3" },
  { value: 5, label: "5" },
  { value: 0, label: "No limit" },
] as const;

const ALIGNMENTS: { value: ToastAlignment; label: string; icon: string }[] = [
  { value: "left", label: "Left", icon: "i-tabler-align-left" },
  { value: "right", label: "Right", icon: "i-tabler-align-right" },
];

const PROGRESS_DIRECTIONS: {
  value: ToastProgressAlignment;
  label: string;
}[] = [
  { value: "right-to-left", label: "Shrink left" },
  { value: "left-to-right", label: "Shrink right" },
];

const PAUSE_STRATEGIES: { value: PauseStrategy; label: string }[] = [
  { value: "resume", label: "Resume" },
  { value: "reset", label: "Restart" },
];

const ORDERS: { value: ToastOrder; label: string }[] = [
  { value: "newest", label: "Newest first" },
  { value: "oldest", label: "Oldest first" },
];

const SWIPE_DIRECTIONS: {
  value: ToastSwipeDirection;
  label: string;
  icon: string;
}[] = [
  { value: "left", label: "Left", icon: "i-tabler-arrow-left" },
  { value: "right", label: "Right", icon: "i-tabler-arrow-right" },
  { value: "up", label: "Up", icon: "i-tabler-arrow-up" },
  { value: "down", label: "Down", icon: "i-tabler-arrow-down" },
];

const BUTTON_ALIGNMENTS: { value: ToastButtonsAlignment; label: string }[] = [
  { value: "top-left", label: "Top left" },
  { value: "top-right", label: "Top right" },
  { value: "center-left", label: "Middle left" },
  { value: "center-right", label: "Middle right" },
  { value: "bottom-left", label: "Bottom left" },
  { value: "bottom-right", label: "Bottom right" },
];

const BUTTON_LAYOUTS: { value: ToastButtonsLayout; label: string }[] = [
  { value: "row", label: "Row" },
  { value: "column", label: "Column" },
];

function onOff(value: boolean, on: string, off = "") {
  return value ? on : off;
}

function list(...parts: string[]) {
  return parts.filter(Boolean).join(", ");
}

const durationLabel = computed(() =>
  state.duration > 0 ? `${state.duration / 1000}s` : "No auto-dismiss",
);

const summaries = computed(() => ({
  timing: list(
    durationLabel.value,
    onOff(state.progressBar, "progress bar"),
    onOff(state.pauseOnHover, "pause on hover"),
  ),
  stack: list(
    state.maxVisible > 0 ? `max ${state.maxVisible}` : "no limit",
    onOff(state.queue, "queue"),
    state.order,
  ),
  behavior: list(
    onOff(state.closeButton, "close button"),
    onOff(state.closeOnClick, "click to close"),
    onOff(state.swipeToDismiss, `swipe ${state.swipeDirection}`),
  ),
  layout: list(state.width, `offset ${state.offset}`),
  content: state.title.trim() || "Default text",
  style: list(state.theme.trim(), state.accentColor, state.bg) || "From look",
  buttons: state.enableButtons
    ? `${state.buttons.length} button${state.buttons.length === 1 ? "" : "s"}`
    : "Off",
  hooks:
    list(
      onOff(state.useOnMount, "onMount"),
      onOff(state.useOnClick, "onClick"),
      onOff(state.useOnClose, "onClose"),
      onOff(state.useOnUnmount, "onUnmount"),
    ) || "Off",
}));
</script>

<template>
  <section class="controls" aria-labelledby="controls-title">
    <header class="controls__head">
      <h2 id="controls-title" class="controls__title">Options</h2>
      <UiButton
        variant="ghost"
        size="sm"
        icon="i-tabler-rotate"
        :disabled="pg.changedCount.value === 0 && state.look === 'default'"
        @click="pg.reset()"
      >
        Reset
      </UiButton>
    </header>

    <AccordionRoot v-model="open" type="multiple" class="controls__list">
      <UiSection
        value="timing"
        title="Timing"
        icon="i-tabler-clock"
        :summary="summaries.timing"
      >
        <UiField label="Auto-dismiss after">
          <UiSegmented
            v-model="state.duration"
            :options="DURATIONS"
            label="Auto-dismiss after"
          />
        </UiField>
        <UiSwitch v-model="state.progressBar" label="Progress bar" />
        <UiField v-if="state.progressBar" label="Progress direction">
          <UiSegmented
            v-model="state.progressAlignment"
            :options="PROGRESS_DIRECTIONS"
            label="Progress direction"
          />
        </UiField>
        <UiSwitch
          v-model="state.pauseOnHover"
          label="Pause on hover"
          hint="Hovering or touching a toast stops its timer."
        />
        <UiField v-if="state.pauseOnHover" label="After hover">
          <UiSegmented
            v-model="state.pauseStrategy"
            :options="PAUSE_STRATEGIES"
            label="After hover"
          />
        </UiField>
      </UiSection>

      <UiSection
        value="behavior"
        title="Behavior"
        icon="i-tabler-hand-finger"
        :summary="summaries.behavior"
      >
        <UiSwitch v-model="state.closeButton" label="Close button" />
        <UiSwitch v-model="state.closeOnClick" label="Close on click" />
        <UiSwitch
          v-model="state.swipeToDismiss"
          label="Swipe to dismiss"
          hint="Drag with a mouse or swipe on touch screens."
        />
        <UiField v-if="state.swipeToDismiss" label="Swipe direction">
          <UiSegmented
            v-model="state.swipeDirection"
            :options="SWIPE_DIRECTIONS"
            label="Swipe direction"
          />
        </UiField>
        <UiSwitch v-model="state.showIcon" label="Icon" />
        <UiSwitch v-model="state.showCreatedAt" label="Timestamp" />
      </UiSection>

      <UiSection
        value="stack"
        title="Stack"
        icon="i-tabler-stack-2"
        :summary="summaries.stack"
      >
        <UiField label="Visible at once">
          <UiSegmented
            v-model="state.maxVisible"
            :options="MAX_VISIBLE"
            label="Visible at once"
          />
        </UiField>
        <UiSwitch
          v-model="state.queue"
          label="Queue the rest"
          hint="Extra toasts wait for a free slot instead of replacing the oldest."
        />
        <UiField label="Order">
          <UiSegmented v-model="state.order" :options="ORDERS" label="Order" />
        </UiField>
        <UiSwitch
          v-model="state.preventDuplicates"
          label="Skip duplicates"
          hint="Same type, title and description at the same position bumps the existing toast."
        />
        <UiSwitch
          v-model="state.overflowScroll"
          label="Scroll when full"
          hint="The stack scrolls when it is taller than the window."
        />
      </UiSection>

      <UiSection
        value="layout"
        title="Layout"
        icon="i-tabler-layout"
        :summary="summaries.layout"
      >
        <UiField label="Text alignment">
          <UiSegmented
            v-model="state.alignment"
            :options="ALIGNMENTS"
            label="Text alignment"
          />
        </UiField>
        <div class="controls__row">
          <UiField v-model="state.width" label="Width" input="text" />
          <UiField v-model="state.offset" label="Offset" input="text" />
          <UiField v-model="state.gap" label="Gap" input="text" />
        </div>
        <UiField
          v-model="state.zIndex"
          label="z-index"
          input="number"
          :min="0"
        />
      </UiSection>

      <UiSection
        value="content"
        title="Text"
        icon="i-tabler-typography"
        :summary="summaries.content"
      >
        <UiField
          v-model="state.title"
          label="Title"
          input="text"
          placeholder="Default for the type"
        />
        <UiField label="Description">
          <template #default="{ id }">
            <textarea
              :id="id"
              v-model="state.description"
              rows="2"
              class="ui-input"
              placeholder="Default for the type"
            />
          </template>
        </UiField>
        <UiSwitch
          v-model="state.fallbackTitle"
          label="Default title when empty"
        />
        <UiSwitch
          v-model="state.fallbackDescription"
          label="Default description when empty"
        />
        <UiSwitch
          v-model="state.supportHtml"
          label="Render HTML"
          hint="Title and description render as HTML. Use trusted content only."
        />
        <UiSwitch
          v-if="state.type === 'loading'"
          v-model="state.simulateFailure"
          label="Loading ends in error"
        />
      </UiSection>

      <UiSection
        value="style"
        title="Color"
        icon="i-tabler-palette"
        :summary="summaries.style"
      >
        <div class="controls__row controls__row--2">
          <UiField
            v-model="state.accentColor"
            label="Accent"
            input="color"
            hint="Text, title and progress bar color."
          />
          <UiField v-model="state.bg" label="Background" input="color" />
        </div>
        <UiField
          v-model="state.theme"
          label="Theme class"
          input="text"
          placeholder="e.g. brand"
          hint="Adds tf-toast-accent--{name} so your CSS can style it."
        />
      </UiSection>

      <UiSection
        value="buttons"
        title="Buttons"
        icon="i-tabler-click"
        :summary="summaries.buttons"
      >
        <UiSwitch v-model="state.enableButtons" label="Action buttons" />
        <template v-if="state.enableButtons">
          <ul class="controls__buttons">
            <li
              v-for="(button, index) in state.buttons"
              :key="button.id"
              class="controls__button"
            >
              <UiField
                v-model="button.value"
                :label="
                  button.mode === 'html'
                    ? `Button ${index + 1} (HTML)`
                    : `Button ${index + 1}`
                "
                input="text"
              />
              <div class="controls__button-flags">
                <UiSwitch
                  v-model="button.dismissAfterClick"
                  label="Close after click"
                />
                <UiButton
                  variant="ghost"
                  size="sm"
                  square
                  icon="i-tabler-trash"
                  :aria-label="`Remove button ${index + 1}`"
                  @click="pg.removeButton(button.id)"
                />
              </div>
            </li>
          </ul>
          <UiButton
            size="sm"
            icon="i-tabler-plus"
            :disabled="state.buttons.length >= 10"
            @click="pg.addButton()"
          >
            Add button
          </UiButton>
          <UiField label="Placement">
            <template #default="{ id }">
              <select
                :id="id"
                v-model="state.buttonsAlignment"
                class="ui-input"
              >
                <option
                  v-for="option in BUTTON_ALIGNMENTS"
                  :key="option.value"
                  :value="option.value"
                >
                  {{ option.label }}
                </option>
              </select>
            </template>
          </UiField>
          <UiField label="Direction">
            <UiSegmented
              v-model="state.buttonsLayout"
              :options="BUTTON_LAYOUTS"
              label="Direction"
            />
          </UiField>
        </template>
      </UiSection>

      <UiSection
        value="hooks"
        title="Hooks"
        icon="i-tabler-webhook"
        :summary="summaries.hooks"
      >
        <p class="controls__note">Calls show up in the Events tab.</p>
        <UiSwitch v-model="state.useOnMount" label="onMount" />
        <UiSwitch v-model="state.useOnClick" label="onClick" />
        <UiSwitch v-model="state.useOnClose" label="onClose" />
        <UiSwitch v-model="state.useOnUnmount" label="onUnmount" />
      </UiSection>
    </AccordionRoot>
  </section>
</template>

<style>
.controls {
  display: flex;
  min-height: 0;
  flex-direction: column;
  border: 1px solid var(--site-line);
  border-radius: var(--site-radius-lg);
  background: var(--site-raised);
}

.controls__head {
  display: flex;
  align-items: center;
  justify-content: space-between;
  padding: 0.75rem 0.75rem 0.75rem 1rem;
  border-bottom: 1px solid var(--site-line);
}

.controls__title {
  font-size: 1.125rem;
  font-weight: 800;
  letter-spacing: -0.02em;
}

.controls__list {
  min-height: 0;
  overflow-y: auto;
  overscroll-behavior: contain;
}

.controls__row {
  display: grid;
  grid-template-columns: repeat(3, minmax(0, 1fr));
  gap: 0.5rem;
}

.controls__row--2 {
  grid-template-columns: repeat(2, minmax(0, 1fr));
}

.controls__note {
  font-size: 0.8125rem;
  color: var(--site-muted);
}

.controls__buttons {
  display: grid;
  gap: 0.75rem;
}

.controls__button {
  display: grid;
  gap: 0.25rem;
  padding: 0.625rem;
  border: 1px solid var(--site-line);
  border-radius: var(--site-radius-sm);
  background: var(--site-surface);
}

.controls__button-flags {
  display: flex;
  align-items: center;
  gap: 0.5rem;
}

.controls__button-flags .ui-switch-row {
  flex: 1;
}

select.ui-input {
  cursor: pointer;
}
</style>
