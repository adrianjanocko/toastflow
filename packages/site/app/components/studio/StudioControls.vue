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
import type { CreatedAtFormat } from "~/composables/usePlayground";
import { CSS_GROUPS } from "~/data/css-fields";
import type { PlaygroundButtonMode } from "~/types/playground-types";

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
    "icon",
    "showCreatedAt",
    "createdAtFormat",
  ],
  stack: [
    "maxVisible",
    "queue",
    "order",
    "preventDuplicates",
    "overflowScroll",
  ],
  layout: ["alignment", "width", "offset", "gap", "zIndex", "containerId"],
  content: [
    "title",
    "description",
    "fallbackTitle",
    "fallbackDescription",
    "supportHtml",
    "simulateFailure",
  ],
  style: ["css", "theme"],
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
  { value: 0, label: "Never", title: "Stays until dismissed" },
] as const;

const MAX_VISIBLE = [
  { value: 1, label: "1" },
  { value: 3, label: "3" },
  { value: 5, label: "5" },
  { value: 0, label: "All", title: "No limit" },
] as const;

const ALIGNMENTS: { value: ToastAlignment; label: string; icon: string }[] = [
  { value: "left", label: "Left", icon: "i-tabler-align-left" },
  { value: "right", label: "Right", icon: "i-tabler-align-right" },
];

const PROGRESS_DIRECTIONS: {
  value: ToastProgressAlignment;
  label: string;
  icon: string;
}[] = [
  {
    value: "right-to-left",
    label: "To the left",
    icon: "i-tabler-arrow-narrow-left",
  },
  {
    value: "left-to-right",
    label: "To the right",
    icon: "i-tabler-arrow-narrow-right",
  },
];

const PAUSE_STRATEGIES: { value: PauseStrategy; label: string }[] = [
  {
    value: "resume",
    label: "Continue",
  },
  { value: "reset", label: "Start over" },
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

const CONTAINERS: {
  value: "window" | "panel";
  label: string;
  title: string;
}[] = [
  { value: "window", label: "Window", title: "The default <ToastContainer />" },
  {
    value: "panel",
    label: "Preview panel",
    title: 'A second <ToastContainer id="panel" /> inside the preview',
  },
];

const CREATED_AT: { value: CreatedAtFormat; label: string; title: string }[] = [
  { value: "locale", label: "Default", title: "Locale time with seconds" },
  { value: "time", label: "Time", title: "Hours and minutes" },
  { value: "datetime", label: "Date", title: "Date and time" },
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

const BUTTON_MODES: { value: PlaygroundButtonMode; label: string }[] = [
  { value: "label", label: "Text" },
  { value: "html", label: "HTML" },
];

function isSet(value: string | number | undefined) {
  return typeof value === "number" || Boolean(value?.trim());
}

// Lengths in summaries: numbers stay plain (they mean px), "1rem" as is.
function px(value: string | number) {
  return String(value);
}

function cssCount(groupId: string) {
  const group = CSS_GROUPS.find((item) => item.id === groupId);
  return (
    group?.fields.filter((field) => isSet(state.css[field.key])).length ?? 0
  );
}

// Collapsed summaries reuse the exact labels of the controls inside.
function list(...parts: (string | false)[]) {
  return parts.filter(Boolean).join(", ");
}

const summaries = computed(() => {
  const cssSet = Object.values(state.css).filter(isSet).length;
  return {
    timing: list(
      state.duration > 0 ? `${state.duration / 1000}s` : "Never",
      state.progressBar && "Progress bar",
      state.pauseOnHover && "Pause on hover",
    ),
    behavior:
      list(
        state.closeButton && "Close button",
        state.closeOnClick && "Close on click",
        state.swipeToDismiss && "Swipe to dismiss",
        state.showIcon && "Icon",
        state.showCreatedAt && "Timestamp",
      ) || "All off",
    stack: list(
      state.maxVisible > 0 ? `${state.maxVisible} visible` : "All visible",
      state.queue && "Queue the rest",
      state.order === "newest" ? "Newest first" : "Oldest first",
    ),
    layout: list(
      px(state.width),
      `offset ${px(state.offset)}`,
      state.containerId === "panel" && "Preview panel",
    ),
    content: state.title.trim() || "Default text",
    style:
      list(state.theme.trim(), cssSet > 0 && `${cssSet} css values`) ||
      "From look",
    buttons: state.enableButtons
      ? `${state.buttons.length} button${state.buttons.length === 1 ? "" : "s"}`
      : "Off",
    hooks:
      list(
        state.useOnMount && "onMount",
        state.useOnClick && "onClick",
        state.useOnClose && "onClose",
        state.useOnUnmount && "onUnmount",
      ) || "Off",
  };
});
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
        <UiField
          label="Auto-dismiss after"
          hint="duration: how long a toast stays, in milliseconds. 0 keeps it until dismissed."
        >
          <UiSegmented
            v-model="state.duration"
            :options="DURATIONS"
            label="Auto-dismiss after"
          />
        </UiField>
        <UiField
          v-model="state.duration"
          label="Exact duration (ms)"
          input="number"
          :min="0"
        />
        <UiSwitch
          v-model="state.progressBar"
          label="Progress bar"
          hint="progressBar: shows the time left for toasts that auto-dismiss."
        />
        <UiField
          v-if="state.progressBar"
          label="Progress runs"
          hint="progressAlignment: which way the bar shrinks."
        >
          <UiSegmented
            v-model="state.progressAlignment"
            :options="PROGRESS_DIRECTIONS"
            label="Progress runs"
          />
        </UiField>
        <UiSwitch
          v-model="state.pauseOnHover"
          label="Pause on hover"
          hint="pauseOnHover: hovering or touching a toast stops its timer."
        />
        <UiField
          v-if="state.pauseOnHover"
          label="After hover the timer"
          hint="pauseStrategy: continue with the time left, or start the full duration again."
        >
          <UiSegmented
            v-model="state.pauseStrategy"
            :options="PAUSE_STRATEGIES"
            label="After hover the timer"
          />
        </UiField>
      </UiSection>

      <UiSection
        value="behavior"
        title="Behavior"
        icon="i-tabler-hand-finger"
        :summary="summaries.behavior"
      >
        <UiSwitch
          v-model="state.closeButton"
          label="Close button"
          hint="closeButton: the small × in the corner."
        />
        <UiSwitch
          v-model="state.closeOnClick"
          label="Close on click"
          hint="closeOnClick: clicking the toast body dismisses it."
        />
        <UiSwitch
          v-model="state.swipeToDismiss"
          label="Swipe to dismiss"
          hint="swipeToDismiss: drag with a mouse or swipe on touch screens."
        />
        <UiField
          v-if="state.swipeToDismiss"
          label="Swipe directions"
          hint="swipeDirection: one direction or several at once."
        >
          <UiMultiToggle
            v-model="state.swipeDirection"
            :options="SWIPE_DIRECTIONS"
            label="Swipe directions"
          />
        </UiField>
        <UiSwitch
          v-model="state.showIcon"
          label="Icon"
          hint="showIcon: the type icon on the left."
        />
        <UiField
          v-if="state.showIcon"
          v-model="state.icon"
          label="Custom icon"
          input="text"
          placeholder="e.g. 🎄 (empty = type icon)"
          hint="icon: a string (emoji, text or svg markup) or, in your app, a Vue component."
        />
        <UiSwitch
          v-model="state.showCreatedAt"
          label="Timestamp"
          hint="showCreatedAt: a small badge with the time the toast appeared."
        />
        <UiField
          v-if="state.showCreatedAt"
          label="Timestamp format"
          hint="createdAtFormatter: a function that formats the time."
        >
          <UiSegmented
            v-model="state.createdAtFormat"
            :options="CREATED_AT"
            label="Timestamp format"
          />
        </UiField>
      </UiSection>

      <UiSection
        value="stack"
        title="Stack"
        icon="i-tabler-stack-2"
        :summary="summaries.stack"
      >
        <UiField
          label="Visible at once"
          hint="maxVisible: per position. Older toasts make room, or wait with Queue."
        >
          <UiSegmented
            v-model="state.maxVisible"
            :options="MAX_VISIBLE"
            label="Visible at once"
          />
        </UiField>
        <UiField
          v-model="state.maxVisible"
          label="Exact limit"
          input="number"
          :min="0"
        />
        <UiSwitch
          v-model="state.queue"
          label="Queue the rest"
          hint="queue: extra toasts wait for a free slot instead of replacing the oldest."
        />
        <UiField
          label="Order"
          hint="order: where new toasts go and which one is replaced first."
        >
          <UiSegmented v-model="state.order" :options="ORDERS" label="Order" />
        </UiField>
        <UiSwitch
          v-model="state.preventDuplicates"
          label="Skip duplicates"
          hint="preventDuplicates: the same type, title and text at one position bumps the existing toast."
        />
        <UiSwitch
          v-model="state.overflowScroll"
          label="Scroll when full"
          hint="overflowScroll: the stack scrolls when it is taller than the window."
        />
      </UiSection>

      <UiSection
        value="layout"
        title="Layout"
        icon="i-tabler-layout"
        :summary="summaries.layout"
      >
        <UiField
          label="Text alignment"
          hint="alignment: text direction inside the toast."
        >
          <UiSegmented
            v-model="state.alignment"
            :options="ALIGNMENTS"
            label="Text alignment"
          />
        </UiField>
        <div class="controls__row">
          <UiField
            v-model="state.width"
            label="Width"
            input="length"
            hint="width: any CSS length."
          />
          <UiField
            v-model="state.offset"
            label="Offset"
            input="length"
            hint="offset: distance from the edge of the window."
          />
          <UiField
            v-model="state.gap"
            label="Gap"
            input="length"
            hint="gap: space between toasts."
          />
        </div>
        <UiField
          label="Container"
          hint="containerId: send toasts to another <ToastContainer id>. Here the second one lives inside the preview."
        >
          <UiSegmented
            v-model="state.containerId"
            :options="CONTAINERS"
            label="Container"
          />
        </UiField>
        <UiField
          v-model="state.zIndex"
          label="z-index"
          input="number"
          :min="0"
          hint="zIndex: stacking order of the toast layer."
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
          hint="Playground only: fills in a title for the chosen type."
        />
        <UiSwitch
          v-model="state.fallbackDescription"
          label="Default description when empty"
          hint="Playground only: fills in a description for the chosen type."
        />
        <UiSwitch
          v-model="state.supportHtml"
          label="Render HTML"
          hint="supportHtml: title and description render as HTML. Use trusted content or a sanitizer."
        />
        <UiSwitch
          v-if="state.type === 'loading'"
          v-model="state.simulateFailure"
          label="Loading ends in error"
          hint="The demo promise rejects, so toast.loading() shows its error state."
        />
      </UiSection>

      <UiSection
        value="style"
        title="Style"
        icon="i-tabler-palette"
        :summary="summaries.style"
      >
        <p class="controls__note">
          Every key of the <code>css</code> option. Values go on top of the
          chosen look.
        </p>
        <UiSubsection
          v-for="group in CSS_GROUPS"
          :key="group.id"
          :title="group.title"
          :count="cssCount(group.id)"
        >
          <StudioCssFields :group="group.id" />
        </UiSubsection>
        <UiField
          v-model="state.theme"
          label="Theme class"
          input="text"
          placeholder="e.g. brand"
          hint="theme: adds tf-toast-accent--{name} so your own CSS can style it."
        />
      </UiSection>

      <UiSection
        value="buttons"
        title="Buttons"
        icon="i-tabler-click"
        :summary="summaries.buttons"
      >
        <UiSwitch
          v-model="state.enableButtons"
          label="Action buttons"
          hint="buttons: actions rendered inside the toast."
        />
        <template v-if="state.enableButtons">
          <ul class="controls__buttons">
            <li
              v-for="(button, index) in state.buttons"
              :key="button.id"
              class="controls__button"
            >
              <div class="controls__button-head">
                <span class="controls__button-title">
                  Button {{ index + 1 }}
                </span>
                <UiButton
                  variant="ghost"
                  size="sm"
                  square
                  icon="i-tabler-trash"
                  :aria-label="`Remove button ${index + 1}`"
                  @click="pg.removeButton(button.id)"
                />
              </div>
              <UiSegmented
                v-model="button.mode"
                :options="BUTTON_MODES"
                :label="`Button ${index + 1} content`"
              />
              <UiField
                v-model="button.value"
                :label="button.mode === 'html' ? 'HTML' : 'Label'"
                input="text"
                :hint="
                  button.mode === 'html'
                    ? 'html: rendered as markup, for icons. Set an aria label too.'
                    : 'label: plain text.'
                "
              />
              <div class="controls__row controls__row--2">
                <UiField
                  v-model="button.ariaLabel"
                  label="Aria label"
                  input="text"
                  hint="ariaLabel: what screen readers announce."
                />
                <UiField
                  v-model="button.className"
                  label="Class"
                  input="text"
                  hint="className: extra class for your CSS."
                />
              </div>
              <UiSwitch
                v-model="button.dismissOnClick"
                label="Close before onClick"
                hint="dismissOnClick: the toast closes, then onClick runs."
              />
              <UiSwitch
                v-model="button.dismissAfterClick"
                label="Close after onClick"
                hint="dismissAfterClick: onClick runs, then the toast closes. Ignored when closing before."
              />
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
          <UiField
            label="Placement"
            hint="buttons.alignment: where the group sits around the text."
          >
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
          <UiField
            label="Direction"
            hint="buttons.layout: buttons side by side or stacked."
          >
            <UiSegmented
              v-model="state.buttonsLayout"
              :options="BUTTON_LAYOUTS"
              label="Direction"
            />
          </UiField>
          <div class="controls__row controls__row--2">
            <UiField
              v-model="state.buttonsGap"
              label="Gap"
              input="length"
              placeholder="5"
              hint="buttons.gap: space between buttons."
            />
            <UiField
              v-model="state.buttonsContentGap"
              label="Gap to text"
              input="length"
              placeholder="5"
              hint="buttons.contentGap: space between the buttons and the text."
            />
          </div>
        </template>
      </UiSection>

      <UiSection
        value="hooks"
        title="Hooks"
        icon="i-tabler-webhook"
        :summary="summaries.hooks"
      >
        <p class="controls__note">
          Calls show up in the Events tab, next to store events.
        </p>
        <UiSwitch
          v-model="state.useOnMount"
          label="onMount"
          hint="Runs once when the toast becomes visible."
        />
        <UiSwitch
          v-model="state.useOnClick"
          label="onClick"
          hint="Runs when the toast body is clicked."
        />
        <UiSwitch
          v-model="state.useOnClose"
          label="onClose"
          hint="Runs right before the toast starts leaving."
        />
        <UiSwitch
          v-model="state.useOnUnmount"
          label="onUnmount"
          hint="Runs once after a visible toast is removed."
        />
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

/* No overscroll containment: when the list cannot scroll, the wheel must
   keep scrolling the page. */
.controls__list {
  min-height: 0;
  overflow-y: auto;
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
  line-height: 1.45;
  color: var(--site-muted);
}

.controls__note code {
  font-family: var(--font-mono);
  font-size: 0.75rem;
}

.controls__buttons {
  display: grid;
  gap: 0.75rem;
}

.controls__button {
  display: grid;
  gap: 0.5rem;
  padding: 0.625rem;
  border: 1px solid var(--site-line);
  border-radius: var(--site-radius-sm);
  background: var(--site-surface);
}

.controls__button-head {
  display: flex;
  align-items: center;
  justify-content: space-between;
}

.controls__button-title {
  font-size: 0.8125rem;
  font-weight: 700;
}

select.ui-input {
  cursor: pointer;
}
</style>
