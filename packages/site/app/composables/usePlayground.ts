import {
  computed,
  inject,
  onBeforeUnmount,
  onMounted,
  provide,
  reactive,
  ref,
  watch,
  type InjectionKey,
} from "vue";
import {
  toast,
  type ToastAlignment,
  type ToastContext,
  type ToastProgressAlignment,
} from "vue-toastflow";
import {
  createToastStore,
  VALID_TOAST_TYPES,
  type PauseStrategy,
  type ToastButton,
  type ToastButtonsAlignment,
  type ToastButtonsLayout,
  type ToastCSSOverrides,
  type ToastId,
  type ToastOptions,
  type ToastOrder,
  type ToastPosition,
  type ToastState,
  type ToastSwipeDirection,
  type ToastType,
} from "toastflow-core";
import type { PlaygroundButton } from "~/types/playground-types";
import { DEFAULT_LOOK_ID, findLook, TOAST_LOOKS } from "~/data/looks";
import { CSS_FIELD_KEYS, isSafeCssValue } from "~/data/css-fields";

export type CreatedAtFormat = "locale" | "time" | "datetime";

// Timestamp presets; the source is what the snippet prints.
export const CREATED_AT_FORMATS: Record<
  Exclude<CreatedAtFormat, "locale">,
  { source: string; format: (createdAt: number) => string }
> = {
  time: {
    source:
      "(createdAt) => new Date(createdAt).toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })",
    format: (createdAt) =>
      new Date(createdAt).toLocaleTimeString([], {
        hour: "2-digit",
        minute: "2-digit",
      }),
  },
  datetime: {
    source:
      "(createdAt) => new Date(createdAt).toLocaleString([], { dateStyle: 'medium', timeStyle: 'short' })",
    format: (createdAt) =>
      new Date(createdAt).toLocaleString([], {
        dateStyle: "medium",
        timeStyle: "short",
      }),
  },
};
const CUSTOM_BRAND_CSS: ToastCSSOverrides = {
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

const VALID_CREATED_AT_FORMATS = new Set<string>([
  "locale",
  "time",
  "datetime",
]);

export type EventLogEntry = {
  id: string;
  label: string;
  timestamp: string;
  detail: string;
};

const MAX_LOG_ENTRIES = 80;
const RESET_CONFIRM_MS = 3000;
const MAX_SHARED_BUTTONS = 10;
const MAX_SHARED_STRING_LENGTH = 500;

export const POSITIONS: readonly ToastPosition[] = [
  "top-left",
  "top-center",
  "top-right",
  "bottom-left",
  "bottom-center",
  "bottom-right",
];
const VALID_POSITIONS = new Set<ToastPosition>(POSITIONS);
const VALID_ALIGNMENTS = new Set<ToastAlignment>(["left", "right"]);
const VALID_PROGRESS_ALIGNMENTS = new Set<ToastProgressAlignment>([
  "left-to-right",
  "right-to-left",
]);
const VALID_ORDERS = new Set<ToastOrder>(["newest", "oldest"]);
const VALID_SWIPE_DIRECTIONS = new Set<ToastSwipeDirection>([
  "right",
  "left",
  "up",
  "down",
]);
const VALID_PAUSE_STRATEGIES = new Set<PauseStrategy>(["resume", "reset"]);
const VALID_BUTTONS_ALIGNMENTS = new Set<ToastButtonsAlignment>([
  "top-left",
  "top-right",
  "center-left",
  "center-right",
  "bottom-left",
  "bottom-right",
]);
const VALID_BUTTONS_LAYOUTS = new Set<ToastButtonsLayout>(["row", "column"]);
const VALID_LOOKS = new Set(TOAST_LOOKS.map((look) => look.id));

const DEFAULT_BUTTON_HTML =
  '<svg xmlns="http://www.w3.org/2000/svg" width="12" height="12" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M3 12a9 9 0 1 0 18 0a9 9 0 0 0-18 0"/><path d="M12 9h.01"/><path d="M11 12h1v4h1"/></svg>';

let buttonCounter = 0;

function createPlaygroundButton(
  partial?: Partial<PlaygroundButton>,
): PlaygroundButton {
  buttonCounter += 1;
  return {
    id: `playground-button-${buttonCounter}`,
    mode: "label",
    value: "Action",
    className: "",
    ariaLabel: "",
    dismissOnClick: false,
    dismissAfterClick: false,
    ...partial,
  };
}

function createDefaultButtons(): PlaygroundButton[] {
  return [
    createPlaygroundButton({ value: "Undo", dismissAfterClick: true }),
    createPlaygroundButton({ mode: "html", value: DEFAULT_BUTTON_HTML }),
  ];
}

export function defaultTitleForType(t: ToastType): string {
  switch (t) {
    case "loading":
      return "Working on it";
    case "success":
      return "Saved";
    case "error":
      return "Something went wrong";
    case "warning":
      return "Heads up";
    case "custom":
      return "Custom toast";
    case "default":
      return "Notification";
    default:
      return "Information";
  }
}

export function defaultDescriptionForType(t: ToastType): string {
  switch (t) {
    case "loading":
      return "Hang tight while we finish this task.";
    case "success":
      return "Your changes have been stored.";
    case "error":
      return "Check the console for more details.";
    case "warning":
      return "Please double-check your input.";
    case "custom":
      return "Style it with a theme or CSS overrides.";
    case "default":
      return "A neutral message without a status.";
    default:
      return "This is just an informational toast.";
  }
}

function resolveContent(
  value: string,
  fallback: string,
  allowFallback: boolean,
) {
  const trimmed = value.trim();
  if (trimmed) {
    return trimmed;
  }
  return allowFallback ? fallback : "";
}

function summarizeClick(ctx: ToastContext, event: MouseEvent) {
  const target = event.target as HTMLElement | null;
  return {
    ctx,
    click: target
      ? {
          tag: target.tagName,
          className: target.className,
          x: event.clientX,
          y: event.clientY,
        }
      : { x: event.clientX, y: event.clientY },
  };
}

function formatLogDetail(detail: unknown): string {
  if (detail === undefined || detail === null) {
    return "-";
  }
  if (typeof detail === "string") {
    return detail;
  }
  try {
    return JSON.stringify(detail, null, 2);
  } catch {
    return String(detail);
  }
}

function escapeString(value: string) {
  return value.replace(/\\/g, "\\\\").replace(/'/g, "\\'");
}

function formatValue(value: unknown): string {
  if (typeof value === "string") {
    return `'${escapeString(value)}'`;
  }
  if (typeof value === "number" || typeof value === "boolean") {
    return String(value);
  }
  if (Array.isArray(value)) {
    return `[${value.map(formatValue).join(", ")}]`;
  }
  if (typeof value === "object" && value !== null) {
    return JSON.stringify(value, null, 2);
  }
  return String(value);
}

type Length = string | number;

// "16px" → 16 so the playground edits plain numbers; other units stay text.
function fromPx(value: Length): Length {
  if (typeof value === "string") {
    const match = /^\s*(-?\d*\.?\d+)px\s*$/.exec(value);
    if (match) {
      return Number(match[1]);
    }
  }
  return value;
}

function isSetLength(value: Length | undefined): value is Length {
  return typeof value === "number"
    ? Number.isFinite(value)
    : typeof value === "string" && value.trim() !== "";
}

function sameLength(a: unknown, b: unknown) {
  const norm = (v: unknown) =>
    typeof v === "number" ? `${v}px` : String(v ?? "").trim();
  return norm(a) === norm(b);
}

function indentLines(lines: string[], indent = "  ") {
  return lines.map((line) => `${indent}${line}`).join("\n");
}

function createPlayground() {
  // SSR fallback: derive the library defaults from a throwaway store instead
  // of duplicating them. The client reads the live store from the plugin.
  const config = import.meta.client
    ? toast.getConfig()
    : createToastStore().getConfig();

  // Baseline for the snippet: only options changed away from these print.
  const snippetDefaults = {
    position: config.position,
    alignment: config.alignment,
    progressAlignment: config.progressAlignment,
    offset: config.offset,
    gap: config.gap,
    width: config.width,
    zIndex: config.zIndex,
    overflowScroll: config.overflowScroll,
    queue: config.queue,
    duration: config.duration,
    maxVisible: config.maxVisible,
    preventDuplicates: config.preventDuplicates,
    order: config.order,
    progressBar: config.progressBar,
    pauseOnHover: config.pauseOnHover,
    pauseStrategy: config.pauseStrategy,
    closeButton: config.closeButton,
    showIcon: config.showIcon,
    closeOnClick: config.closeOnClick,
    swipeToDismiss: config.swipeToDismiss,
    swipeDirection: (Array.isArray(config.swipeDirection)
      ? config.swipeDirection
      : [config.swipeDirection]) as ToastSwipeDirection[],
    supportHtml: config.supportHtml,
    showCreatedAt: config.showCreatedAt,
  };

  // Single source of truth for the initial state and for "Reset".
  function createDefaultState() {
    return {
      ...snippetDefaults,
      offset: fromPx(snippetDefaults.offset) as Length,
      gap: fromPx(snippetDefaults.gap) as Length,
      width: fromPx(snippetDefaults.width) as Length,
      type: "success" as ToastType,
      look: DEFAULT_LOOK_ID,

      theme: "",
      // Text icon (e.g. an emoji) instead of the type icon; "" = type icon.
      icon: "",
      // "" = the default container; "panel" = the one inside the preview.
      containerId: "window" as "window" | "panel",
      // Any key of the public `css` option, applied on top of the look.
      css: {} as Record<string, Length>,
      createdAtFormat: "locale" as CreatedAtFormat,

      simulateFailure: false,

      enableButtons: false,
      buttonsAlignment: "bottom-right" as ToastButtonsAlignment,
      buttonsLayout: "row" as ToastButtonsLayout,
      buttonsGap: "" as Length,
      buttonsContentGap: "" as Length,
      buttons: createDefaultButtons(),

      useOnMount: false,
      useOnUnmount: false,
      useOnClick: false,
      useOnClose: false,

      title: "",
      description: "",
      fallbackTitle: true,
      fallbackDescription: true,
    };
  }

  type PlaygroundState = ReturnType<typeof createDefaultState>;

  const state = reactive(createDefaultState()) as PlaygroundState;
  const queuePaused = ref(false);
  const lastId = ref<ToastId | null>(null);
  const eventLog = ref<EventLogEntry[]>([]);
  const unreadEvents = ref(0);
  const isResetArmed = ref(false);
  const notice = ref("");
  // True once a shared link has been applied (the options panel then opens
  // the sections that link changed).
  const sharedFromLink = ref(false);

  let resetArmTimer: ReturnType<typeof setTimeout> | undefined;
  let noticeTimer: ReturnType<typeof setTimeout> | undefined;
  let unsubscribeFromStore: (() => void) | undefined;
  let unsubscribeFromEvents: (() => void) | undefined;

  function flashNotice(message: string) {
    notice.value = message;
    clearTimeout(noticeTimer);
    noticeTimer = setTimeout(() => {
      notice.value = "";
    }, 1800);
  }

  /* ----- content ----- */

  function getContentForType(targetType: ToastType) {
    const title = resolveContent(
      state.title,
      defaultTitleForType(targetType),
      state.fallbackTitle,
    );
    const description = resolveContent(
      state.description,
      defaultDescriptionForType(targetType),
      state.fallbackDescription,
    );
    // A toast needs at least a title or a description.
    if (title || description) {
      return { title, description };
    }
    return {
      title: defaultTitleForType(targetType),
      description: defaultDescriptionForType(targetType),
    };
  }

  /* ----- event log ----- */

  function recordEvent(label: string, detail: unknown) {
    const entry: EventLogEntry = {
      id: `evt-${Date.now()}-${Math.random().toString(16).slice(2)}`,
      label,
      timestamp: new Date().toLocaleTimeString(),
      detail: formatLogDetail(detail),
    };
    eventLog.value = [entry, ...eventLog.value].slice(0, MAX_LOG_ENTRIES);
    unreadEvents.value += 1;
  }

  function clearEventLog() {
    eventLog.value = [];
    unreadEvents.value = 0;
  }

  /* ----- config ----- */

  const activeLook = computed(() => findLook(state.look));

  const buttonsConfig = computed((): ToastOptions["buttons"] | undefined => {
    if (!state.enableButtons) {
      return undefined;
    }

    const buttons = state.buttons
      .filter((button) => button.value.trim().length > 0)
      .map(function (button): ToastButton {
        const base = {
          id: button.id,
          className: button.className.trim() || undefined,
          ariaLabel: button.ariaLabel.trim() || undefined,
          dismissOnClick: button.dismissOnClick,
          dismissAfterClick: button.dismissAfterClick,
          onClick(ctx: ToastContext) {
            recordEvent("button.onClick", ctx);
          },
        };
        return button.mode === "html"
          ? { ...base, html: button.value }
          : { ...base, label: button.value };
      });

    if (!buttons.length) {
      return undefined;
    }

    return {
      alignment: state.buttonsAlignment,
      layout: state.buttonsLayout,
      buttons,
      gap: isSetLength(state.buttonsGap) ? state.buttonsGap : undefined,
      contentGap: isSetLength(state.buttonsContentGap)
        ? state.buttonsContentGap
        : undefined,
    };
  });

  // Look first (it can depend on the type), then the color fields on top.
  function cssFor(type: ToastType): ToastCSSOverrides | undefined {
    const overrides: ToastCSSOverrides = { ...activeLook.value.css(type) };
    // "custom" has no colors of its own; with nothing else set, show what it
    // is for with a brand palette (it lands in the code like any css).
    const hasOwnCss = Object.values(state.css).some(isSetLength);
    if (type === "custom" && state.look === DEFAULT_LOOK_ID && !hasOwnCss) {
      Object.assign(overrides, CUSTOM_BRAND_CSS);
    }
    const target = overrides as Record<string, Length>;
    for (const [key, value] of Object.entries(state.css)) {
      if (isSetLength(value)) {
        target[key] = typeof value === "string" ? value.trim() : value;
      }
    }
    return Object.keys(overrides).length ? overrides : undefined;
  }

  const baseConfig = computed<Partial<ToastOptions>>(function () {
    const options: Partial<ToastOptions> = {
      offset: state.offset,
      gap: state.gap,
      zIndex: state.zIndex,
      width: state.width,
      overflowScroll: state.overflowScroll,
      queue: state.queue,
      duration: state.duration,
      maxVisible: state.maxVisible,
      position: state.position,
      alignment: state.alignment,
      progressAlignment: state.progressAlignment,
      preventDuplicates: state.preventDuplicates,
      order: state.order,
      progressBar: state.progressBar,
      pauseOnHover: state.pauseOnHover,
      pauseStrategy: state.pauseStrategy,
      animation: {
        name: config.animation.name,
        bump: config.animation.bump,
        clearAll: config.animation.clearAll,
      },
      closeButton: state.closeButton,
      showIcon: state.showIcon,
      closeOnClick: state.closeOnClick,
      swipeToDismiss: state.swipeToDismiss,
      swipeDirection:
        state.swipeDirection.length === 1
          ? state.swipeDirection[0]
          : [...state.swipeDirection],
      supportHtml: state.supportHtml,
      showCreatedAt: state.showCreatedAt,
    };

    if (state.icon.trim()) {
      options.icon = state.icon.trim();
    }
    if (state.containerId === "panel") {
      options.containerId = "panel";
    }
    if (state.createdAtFormat !== "locale") {
      options.createdAtFormatter =
        CREATED_AT_FORMATS[state.createdAtFormat].format;
    }

    if (state.theme.trim()) {
      options.theme = state.theme.trim();
    }
    if (buttonsConfig.value) {
      options.buttons = buttonsConfig.value;
    }
    if (state.useOnMount) {
      options.onMount = (ctx) => recordEvent("onMount", ctx);
    }
    if (state.useOnUnmount) {
      options.onUnmount = (ctx) => recordEvent("onUnmount", ctx);
    }
    if (state.useOnClick) {
      options.onClick = (ctx, event) =>
        recordEvent("onClick", summarizeClick(ctx, event));
    }
    if (state.useOnClose) {
      options.onClose = (ctx) => recordEvent("onClose", ctx);
    }

    return options;
  });

  function optionsFor(type: ToastType): Partial<ToastOptions> {
    const css = cssFor(type);
    return css ? { ...baseConfig.value, css } : baseConfig.value;
  }

  /* ----- actions ----- */

  function pushLoading() {
    const loadingContent = getContentForType("loading");
    const successContent = getContentForType("success");
    const errorContent = getContentForType("error");
    const shouldFail = state.simulateFailure;

    const task = new Promise<string>(function (resolve, reject) {
      setTimeout(function () {
        if (shouldFail) {
          reject(new Error("Promise rejected"));
        } else {
          resolve("done");
        }
      }, 1500);
    });

    // Snapshot now: the success/error state must keep the settings this toast
    // was shown with, even if the playground changes while it is loading.
    const loadingOptions = optionsFor("loading");
    const successOptions = optionsFor("success");
    const errorOptions = optionsFor("error");

    const pending = toast.loading(task, {
      loading: { ...loadingOptions, ...loadingContent },
      success: () => ({ ...successOptions, ...successContent }),
      error(error: unknown) {
        const message =
          error instanceof Error && error.message
            ? error.message
            : errorContent.description;
        return {
          ...errorOptions,
          ...errorContent,
          description: message,
        };
      },
    });

    lastId.value = pending.toastId;
    recordEvent("toast.loading", { id: pending.toastId });
  }

  function push(typeOverride?: ToastType) {
    const toastType = typeOverride ?? state.type;
    if (typeOverride) {
      state.type = typeOverride;
    }

    if (toastType === "loading") {
      pushLoading();
      return;
    }

    lastId.value = toast.show({
      ...optionsFor(toastType),
      type: toastType,
      ...getContentForType(toastType),
    });
    recordEvent("toast.show", { id: lastId.value, type: toastType });
  }

  function pushBurst() {
    for (let i = 0; i < 5; i += 1) {
      push();
    }
  }

  // A toast is "live" while it is visible (not animating out) or queued.
  function isLiveToastId(id: ToastId, current: ToastState = toast.getState()) {
    return (
      current.toasts.some(
        (t) => t.id === id && t.phase !== "leaving" && t.phase !== "clear-all",
      ) || current.queue.some((t) => t.id === id)
    );
  }

  function updateLast() {
    if (!lastId.value || !isLiveToastId(lastId.value)) {
      lastId.value = null;
      flashNotice("No live toast to update");
      return;
    }

    const title = resolveContent(
      state.title,
      "Updated toast",
      state.fallbackTitle,
    );
    const description = resolveContent(
      state.description,
      "This toast was updated from the Toastflow playground.",
      state.fallbackDescription,
    );

    const current = toast.getState();
    const liveType =
      [...current.toasts, ...current.queue].find((t) => t.id === lastId.value)
        ?.type ?? state.type;

    toast.update(lastId.value, {
      ...optionsFor(liveType),
      title: title ? `${title} (updated)` : "",
      description,
    });
    recordEvent("toast.update", { id: lastId.value });
  }

  function dismissAll() {
    toast.dismissAll();
  }

  function pauseQueue() {
    toast.pauseQueue();
    queuePaused.value = true;
  }

  function resumeQueue() {
    toast.resumeQueue();
    queuePaused.value = false;
  }

  let resetHintId: ToastId | null = null;

  function disarmReset() {
    clearTimeout(resetArmTimer);
    resetArmTimer = undefined;
    isResetArmed.value = false;
    if (resetHintId) {
      toast.dismiss(resetHintId);
      resetHintId = null;
    }
  }

  function reset() {
    Object.assign(state, createDefaultState());
    resumeQueue();
    lastId.value = null;
    disarmReset();
    flashNotice("Reset to defaults");
    // Feedback with the library itself, in the default look and position.
    toast.success({
      title: "Playground reset",
      description: "Every option is back to its default.",
      duration: 2500,
    });
  }

  // Keyboard reset needs two presses so a stray "R" cannot wipe the config.
  function requestResetFromKeyboard() {
    if (isResetArmed.value) {
      reset();
      return;
    }
    isResetArmed.value = true;
    resetHintId = toast.info({
      title: "Press R again to reset",
      description: "All options go back to their defaults.",
      duration: RESET_CONFIRM_MS,
    });
    resetArmTimer = setTimeout(disarmReset, RESET_CONFIRM_MS);
  }

  function addButton() {
    state.buttons = [...state.buttons, createPlaygroundButton()];
  }

  function removeButton(id: string) {
    state.buttons = state.buttons.filter((button) => button.id !== id);
  }

  // State keys that differ from the defaults (button ids are ignored).
  function changedKeys(): Set<keyof PlaygroundState> {
    const defaults = createDefaultState();
    const changed = new Set<keyof PlaygroundState>();
    for (const key of Object.keys(defaults) as (keyof PlaygroundState)[]) {
      if (key === "buttons") {
        continue;
      }
      if (JSON.stringify(state[key]) !== JSON.stringify(defaults[key])) {
        changed.add(key);
      }
    }
    return changed;
  }

  /* ----- sharing ----- */

  function shareableState() {
    // HTML rendering is never shared (see hydrateFromQuery).
    const { supportHtml: _omit, ...rest } = state;
    return rest;
  }

  function buildShareLink() {
    if (!import.meta.client) {
      return "";
    }
    const params = new URLSearchParams();
    params.set("state", JSON.stringify(shareableState()));
    return `${window.location.origin}${window.location.pathname}?${params.toString()}`;
  }

  function readString(value: unknown): string | undefined {
    return typeof value === "string"
      ? value.slice(0, MAX_SHARED_STRING_LENGTH)
      : undefined;
  }

  function readSharedButtons(raw: unknown): PlaygroundButton[] {
    if (!Array.isArray(raw)) {
      return [];
    }
    const safe: PlaygroundButton[] = [];
    for (const entry of raw.slice(0, MAX_SHARED_BUTTONS)) {
      if (!entry || typeof entry !== "object") {
        continue;
      }
      const button = entry as Record<string, unknown>;
      const value = readString(button.value)?.trim() ?? "";
      if (!value) {
        continue;
      }
      // HTML-mode buttons are always downgraded to plain-text labels.
      safe.push(
        createPlaygroundButton({
          mode: "label",
          value,
          className: readString(button.className) ?? "",
          ariaLabel: readString(button.ariaLabel) ?? "",
          dismissOnClick: button.dismissOnClick === true,
          dismissAfterClick: button.dismissAfterClick === true,
        }),
      );
    }
    return safe;
  }

  function hydrateFromQuery() {
    const raw = new URLSearchParams(window.location.search).get("state");
    if (!raw) {
      return;
    }

    let parsed: unknown;
    try {
      parsed = JSON.parse(raw);
    } catch {
      parsed = null;
    }
    if (!parsed || typeof parsed !== "object") {
      siteError(
        "This shared setup could not be read",
        "The playground opened with the default settings instead.",
      );
      return;
    }
    sharedFromLink.value = true;
    applyUntrusted(parsed as Record<string, unknown>);
  }

  // Applies settings from an untrusted source (a shared link, the AI
  // describer): every key is type- and range-checked, HTML is never enabled.
  function applyUntrusted(shared: Record<string, unknown>) {
    const target = state as unknown as Record<string, unknown>;

    function str(key: keyof PlaygroundState) {
      const value = readString(shared[key]);
      if (value !== undefined) {
        target[key] = value;
      }
    }
    // A number (pixels) or a short CSS length string.
    function len(key: keyof PlaygroundState) {
      const value = shared[key];
      if (typeof value === "number" && Number.isFinite(value)) {
        target[key] = value;
      } else if (isSafeCssValue(value)) {
        target[key] = fromPx(value);
      }
    }
    function bool(key: keyof PlaygroundState) {
      if (typeof shared[key] === "boolean") {
        target[key] = shared[key];
      }
    }
    function num(key: keyof PlaygroundState, min?: number) {
      const value = shared[key];
      if (
        typeof value === "number" &&
        Number.isFinite(value) &&
        (min === undefined || value >= min)
      ) {
        target[key] = value;
      }
    }
    function oneOf(key: keyof PlaygroundState, allowed: ReadonlySet<string>) {
      const value = shared[key];
      if (typeof value === "string" && allowed.has(value)) {
        target[key] = value;
      }
    }

    oneOf("position", VALID_POSITIONS);
    oneOf("alignment", VALID_ALIGNMENTS);
    oneOf("progressAlignment", VALID_PROGRESS_ALIGNMENTS);
    oneOf("type", VALID_TOAST_TYPES as ReadonlySet<string>);
    oneOf("look", VALID_LOOKS);
    len("offset");
    len("gap");
    num("zIndex");
    len("width");
    bool("overflowScroll");
    bool("queue");
    num("duration", 0);
    num("maxVisible", 0);
    bool("preventDuplicates");
    oneOf("order", VALID_ORDERS);
    bool("progressBar");
    bool("pauseOnHover");
    oneOf("pauseStrategy", VALID_PAUSE_STRATEGIES);
    bool("closeButton");
    bool("showIcon");
    bool("closeOnClick");
    bool("swipeToDismiss");
    // Legacy links carry one direction as a string.
    const sharedSwipe = Array.isArray(shared.swipeDirection)
      ? shared.swipeDirection
      : [shared.swipeDirection];
    const swipe = [
      ...new Set(
        sharedSwipe.filter(
          (value): value is ToastSwipeDirection =>
            typeof value === "string" &&
            VALID_SWIPE_DIRECTIONS.has(value as ToastSwipeDirection),
        ),
      ),
    ];
    if (swipe.length) {
      state.swipeDirection = swipe;
    }
    // Never restore HTML rendering from a URL: shared links must not be able
    // to inject markup into the page.
    state.supportHtml = false;
    bool("showCreatedAt");
    str("theme");
    oneOf("createdAtFormat", VALID_CREATED_AT_FORMATS);
    // A short text icon only (an emoji or a symbol), never markup.
    const sharedIcon = readString(shared.icon);
    if (
      sharedIcon !== undefined &&
      sharedIcon.length <= 8 &&
      !/[<>]/.test(sharedIcon)
    ) {
      state.icon = sharedIcon;
    }
    oneOf("containerId", new Set(["window", "panel"]));
    // `css` object, plus the accentColor/bg keys of older links.
    const sharedCss: Record<string, unknown> = {
      ...(shared.css && typeof shared.css === "object"
        ? (shared.css as Record<string, unknown>)
        : {}),
      ...(shared.accentColor ? { accentColor: shared.accentColor } : {}),
      ...(shared.bg ? { bg: shared.bg } : {}),
    };
    const css: Record<string, Length> = {};
    for (const [key, value] of Object.entries(sharedCss)) {
      if (!CSS_FIELD_KEYS.has(key)) {
        continue;
      }
      if (typeof value === "number" && Number.isFinite(value)) {
        css[key] = value;
      } else if (isSafeCssValue(value) && value.trim()) {
        css[key] = fromPx(value);
      }
    }
    state.css = css;
    bool("simulateFailure");
    bool("enableButtons");
    oneOf("buttonsAlignment", VALID_BUTTONS_ALIGNMENTS);
    oneOf("buttonsLayout", VALID_BUTTONS_LAYOUTS);
    len("buttonsGap");
    len("buttonsContentGap");
    const sharedButtons = readSharedButtons(shared.buttons);
    if (sharedButtons.length) {
      state.buttons = sharedButtons;
    }
    str("title");
    str("description");
    bool("fallbackTitle");
    bool("fallbackDescription");
  }

  /* ----- snippet ----- */

  function buildButtonsSnippetLines() {
    const buttons = state.enableButtons
      ? state.buttons.filter((button) => button.value.trim().length > 0)
      : [];
    if (!buttons.length) {
      return [];
    }

    const lines = ["buttons: {", `  alignment: '${state.buttonsAlignment}',`];
    if (state.buttonsLayout !== "row") {
      lines.push(`  layout: '${state.buttonsLayout}',`);
    }
    if (isSetLength(state.buttonsGap)) {
      lines.push(`  gap: ${formatValue(state.buttonsGap)},`);
    }
    if (isSetLength(state.buttonsContentGap)) {
      lines.push(`  contentGap: ${formatValue(state.buttonsContentGap)},`);
    }
    lines.push("  buttons: [");
    for (const button of buttons) {
      lines.push("    {");
      lines.push(
        button.mode === "html"
          ? `      html: '${escapeString(button.value)}',`
          : `      label: '${escapeString(button.value)}',`,
      );
      if (button.className.trim()) {
        lines.push(`      className: '${escapeString(button.className)}',`);
      }
      if (button.ariaLabel.trim()) {
        lines.push(`      ariaLabel: '${escapeString(button.ariaLabel)}',`);
      }
      if (button.dismissOnClick) {
        lines.push("      dismissOnClick: true,");
      }
      if (button.dismissAfterClick) {
        lines.push("      dismissAfterClick: true,");
      }
      lines.push(
        "      onClick(ctx) {",
        "        console.log('button click', ctx);",
        "      },",
      );
      lines.push("    },");
    }
    lines.push("  ],", "},");
    return lines;
  }

  function buildCssSnippetLines(type: ToastType | null) {
    const overrides = type ? cssFor(type) : undefined;
    if (!overrides) {
      return [];
    }
    return [
      "css: {",
      ...Object.entries(overrides).map(
        ([key, value]) => `  ${key}: ${formatValue(value)},`,
      ),
      "},",
    ];
  }

  // Options shared by every toast (everything except type/title/description).
  // `cssType`: type whose look css to print, or null to leave css out.
  function buildSharedOptionLines(cssType: ToastType | null) {
    const lines: string[] = [];
    const LENGTH_KEYS = new Set(["offset", "gap", "width"]);
    function add(key: string, value: unknown, defaultValue?: unknown) {
      if (value === undefined || value === "") {
        return;
      }
      if (
        defaultValue !== undefined &&
        (value === defaultValue ||
          (LENGTH_KEYS.has(key) && sameLength(value, defaultValue)))
      ) {
        return;
      }
      lines.push(`${key}: ${formatValue(value)},`);
    }

    const d = snippetDefaults;
    add("position", state.position, d.position);
    add("alignment", state.alignment, d.alignment);
    add("progressAlignment", state.progressAlignment, d.progressAlignment);
    add("offset", state.offset, d.offset);
    add("gap", state.gap, d.gap);
    add("width", state.width, d.width);
    add("zIndex", state.zIndex, d.zIndex);
    add("overflowScroll", state.overflowScroll, d.overflowScroll);
    add("queue", state.queue, d.queue);
    add("duration", state.duration, d.duration);
    add("maxVisible", state.maxVisible, d.maxVisible);
    add("preventDuplicates", state.preventDuplicates, d.preventDuplicates);
    add("order", state.order, d.order);
    add("progressBar", state.progressBar, d.progressBar);
    add("pauseOnHover", state.pauseOnHover, d.pauseOnHover);
    add("pauseStrategy", state.pauseStrategy, d.pauseStrategy);
    add("closeButton", state.closeButton, d.closeButton);
    add("showIcon", state.showIcon, d.showIcon);
    add("closeOnClick", state.closeOnClick, d.closeOnClick);
    add("swipeToDismiss", state.swipeToDismiss, d.swipeToDismiss);
    if (state.swipeToDismiss) {
      const directions = state.swipeDirection;
      const isDefaultSwipe =
        directions.length === d.swipeDirection.length &&
        directions.every((value) => d.swipeDirection.includes(value));
      if (!isDefaultSwipe) {
        add(
          "swipeDirection",
          directions.length === 1 ? directions[0] : [...directions],
        );
      }
    }
    add("supportHtml", state.supportHtml, d.supportHtml);
    add("showCreatedAt", state.showCreatedAt, d.showCreatedAt);
    add("theme", state.theme.trim());
    if (state.showIcon) {
      add("icon", state.icon.trim());
    }
    if (state.containerId === "panel") {
      add("containerId", "panel");
    }
    if (state.showCreatedAt && state.createdAtFormat !== "locale") {
      lines.push(
        `createdAtFormatter: ${CREATED_AT_FORMATS[state.createdAtFormat].source},`,
      );
    }

    lines.push(...buildCssSnippetLines(cssType), ...buildButtonsSnippetLines());

    if (state.useOnMount) {
      lines.push("onMount(ctx) {", "  console.log('onMount', ctx);", "},");
    }
    if (state.useOnUnmount) {
      lines.push("onUnmount(ctx) {", "  console.log('onUnmount', ctx);", "},");
    }
    if (state.useOnClick) {
      lines.push(
        "onClick(ctx, event) {",
        "  console.log('onClick', ctx, event);",
        "},",
      );
    }
    if (state.useOnClose) {
      lines.push("onClose(ctx) {", "  console.log('onClose', ctx);", "},");
    }
    return lines;
  }

  // Mirrors pushLoading(): the same shared options feed the loading, success,
  // and error states; only the text differs.
  function buildLoadingSnippet() {
    const loadingContent = getContentForType("loading");
    const successContent = getContentForType("success");
    const errorContent = getContentForType("error");
    // One shared css object when the look is the same for every state,
    // otherwise each state gets its own.
    const states = ["loading", "success", "error"] as const;
    const cssByState = states.map((t) => JSON.stringify(cssFor(t) ?? null));
    const sharedCss = cssByState.every((c) => c === cssByState[0]);
    const body = indentLines(
      buildSharedOptionLines(sharedCss ? "loading" : null),
    );
    function stateCss(type: ToastType, indent: string) {
      return sharedCss
        ? ""
        : buildCssSnippetLines(type)
            .map(
              (line) => `${indent}${line}
`,
            )
            .join("");
    }
    const settle = state.simulateFailure
      ? "reject(new Error('Promise rejected'))"
      : "resolve('done')";

    return `import { toast } from 'vue-toastflow';

const task = new Promise((resolve, reject) => {
  setTimeout(() => ${settle}, 1500);
});

const toastConfig = {
${body}
};

toast.loading(task, {
  loading: {
    ...toastConfig,
    title: ${formatValue(loadingContent.title)},
    description: ${formatValue(loadingContent.description)},
${stateCss("loading", "    ")}  },
  success() {
    return {
      ...toastConfig,
      title: ${formatValue(successContent.title)},
      description: ${formatValue(successContent.description)},
${stateCss("success", "      ")}    };
  },
  error(error) {
    return {
      ...toastConfig,
      title: ${formatValue(errorContent.title)},
      description:
        error instanceof Error && error.message
          ? error.message
          : ${formatValue(errorContent.description)},
${stateCss("error", "      ")}    };
  },
});
`;
  }

  function buildSnippet() {
    if (state.type === "loading") {
      return buildLoadingSnippet();
    }
    const content = getContentForType(state.type);
    const body = indentLines([
      `type: ${formatValue(state.type)},`,
      `title: ${formatValue(content.title)},`,
      `description: ${formatValue(content.description)},`,
      ...buildSharedOptionLines(state.type),
    ]);

    return `import { toast } from 'vue-toastflow';

toast.show({
${body}
});
`;
  }

  const codeSnippet = computed(function () {
    const code = currentFlow.value
      ? buildFlowSnippet(currentFlow.value)
      : buildSnippet();
    return state.containerId === "panel"
      ? `// Also render <ToastContainer id="${state.containerId}" /> in your app.
${code}`
      : code;
  });

  // "Describe your toast": the server turns text into settings, which go
  // through the same checks as a shared link, then show a toast.
  const isDescribing = ref(false);
  // Sent back with the next request so a repeat comes out different.
  let lastDescribed: Record<string, unknown> | null = null;

  async function describe(prompt: string): Promise<void> {
    isDescribing.value = true;
    try {
      const { settings } = await $fetch<{ settings: Record<string, unknown> }>(
        "/api/describe-toast",
        { method: "POST", body: { prompt, previous: lastDescribed } },
      );
      lastDescribed = settings ?? null;
      Object.assign(state, createDefaultState());
      applyUntrusted(settings ?? {});
      playFlow(settings?.flow);
    } catch (error) {
      const status = (error as { statusCode?: number }).statusCode;
      if (status === 429) {
        siteError(
          "Too many requests",
          "You can describe more toasts in a few minutes.",
        );
      } else {
        siteError(
          "Could not build that toast",
          "Try describing it a little differently.",
        );
      }
    } finally {
      isDescribing.value = false;
    }
  }

  // An AI-described flow, normalized: every field is checked like shared
  // state. It stays "active" (code + Replay) until the settings change.
  type Flow =
    | {
        kind: "loading";
        loadingTitle: string;
        loadingDescription: string;
        resultType: ToastType;
        resultTitle: string;
        resultDescription: string;
      }
    | {
        kind: "update";
        afterMs: number;
        resultType: ToastType;
        resultTitle: string;
        resultDescription: string;
      }
    | { kind: "burst"; titles: string[] }
    | {
        kind: "progress";
        steps: number;
        // Empty title: reaching 100% dismisses the toast.
        resultType: ToastType;
        resultTitle: string;
        resultDescription: string;
      };

  const activeFlow = ref<{ flow: Flow; snapshot: string } | null>(null);
  const currentFlow = computed(() =>
    activeFlow.value && activeFlow.value.snapshot === JSON.stringify(state)
      ? activeFlow.value.flow
      : null,
  );

  function normalizeFlow(raw: unknown): Flow | null {
    if (!raw || typeof raw !== "object") {
      return null;
    }
    const flow = raw as Record<string, unknown>;
    const text = (value: unknown, fallback = "") =>
      readString(value)?.slice(0, 160).trim() || fallback;
    const resultType = VALID_TOAST_TYPES.has(flow.resultType as ToastType)
      ? (flow.resultType as ToastType)
      : "success";

    if (flow.kind === "loading") {
      return {
        kind: "loading",
        loadingTitle: text(flow.loadingTitle, "Working on it"),
        loadingDescription: text(flow.loadingDescription),
        resultType,
        resultTitle: text(flow.resultTitle, "Done"),
        resultDescription: text(flow.resultDescription),
      };
    }
    if (flow.kind === "update") {
      const ms = typeof flow.afterMs === "number" ? flow.afterMs : 2500;
      return {
        kind: "update",
        afterMs: Math.round(Math.min(Math.max(ms, 1000), 6000)),
        resultType,
        resultTitle: text(flow.resultTitle, "Updated"),
        resultDescription: text(flow.resultDescription),
      };
    }
    if (flow.kind === "progress") {
      const steps = typeof flow.steps === "number" ? flow.steps : 5;
      return {
        kind: "progress",
        steps: Math.round(Math.min(Math.max(steps, 2), 10)),
        resultType,
        resultTitle: text(flow.resultTitle),
        resultDescription: text(flow.resultDescription),
      };
    }
    if (flow.kind === "burst" && Array.isArray(flow.titles)) {
      const titles = flow.titles
        .map((title) => text(title))
        .filter(Boolean)
        .slice(0, 5);
      return titles.length ? { kind: "burst", titles } : null;
    }
    return null;
  }

  function runFlow(flow: Flow | null) {
    if (!flow) {
      push();
      return;
    }
    if (flow.kind === "loading") {
      const loadingOptions = optionsFor("loading");
      const resultOptions = optionsFor(flow.resultType);
      const errorOptions = optionsFor("error");
      const pending = toast.loading(
        new Promise((resolve) => setTimeout(resolve, 2000)),
        {
          loading: {
            ...loadingOptions,
            title: flow.loadingTitle,
            description: flow.loadingDescription,
          },
          success: () => ({
            ...resultOptions,
            type: flow.resultType,
            title: flow.resultTitle,
            description: flow.resultDescription,
          }),
          // The demo promise always resolves; required by the type.
          error: () => ({ ...errorOptions, title: "Something went wrong" }),
        },
      );
      lastId.value = pending.toastId;
      recordEvent("toast.loading", { id: pending.toastId });
      return;
    }
    if (flow.kind === "update") {
      push();
      const id = lastId.value;
      const resultOptions = optionsFor(flow.resultType);
      if (id) {
        setTimeout(() => {
          toast.update(id, {
            ...resultOptions,
            type: flow.resultType,
            title: flow.resultTitle,
            description: flow.resultDescription,
            duration: 4000,
          });
          recordEvent("toast.update", { id });
        }, flow.afterMs);
      }
      return;
    }
    if (flow.kind === "progress") {
      runProgressFlow(flow);
      return;
    }
    const options = optionsFor(state.type);
    const content = getContentForType(state.type);
    for (const title of flow.titles) {
      lastId.value = toast.show({
        ...options,
        type: state.type,
        title,
        description: content.description,
      });
      recordEvent("toast.show", { id: lastId.value, title });
    }
  }

  // Manual progress: one toast whose bar is moved with toast.update().
  function runProgressFlow(flow: Extract<Flow, { kind: "progress" }>) {
    const content = getContentForType(state.type);
    const id = toast.show({
      ...optionsFor(state.type),
      type: state.type,
      title: content.title,
      description: content.description,
      progress: 0,
    });
    lastId.value = id;
    recordEvent("toast.show", { id, progress: 0 });
    for (let step = 1; step <= flow.steps; step++) {
      setTimeout(() => {
        const done = step === flow.steps;
        if (done && flow.resultTitle) {
          toast.update(id, {
            ...optionsFor(flow.resultType),
            type: flow.resultType,
            title: flow.resultTitle,
            description: flow.resultDescription,
            progress: null,
          });
        } else {
          toast.update(id, { progress: step / flow.steps });
        }
        recordEvent("toast.update", { id, progress: step / flow.steps });
      }, step * 700);
    }
  }

  function playFlow(raw: unknown) {
    const flow = normalizeFlow(raw);
    activeFlow.value = flow ? { flow, snapshot: JSON.stringify(state) } : null;
    runFlow(flow);
  }

  // Shows the current setup again, including a described flow.
  function replay() {
    runFlow(currentFlow.value);
  }

  function buildFlowSnippet(flow: Flow) {
    const config = indentLines(buildSharedOptionLines(state.type));
    const head = `import { toast } from 'vue-toastflow';

const toastConfig = {
${config}
};
`;
    if (flow.kind === "loading") {
      return `${head}
toast.loading(task, {
  loading: {
    ...toastConfig,
    title: ${formatValue(flow.loadingTitle)},
    description: ${formatValue(flow.loadingDescription)},
  },
  success: () => ({
    ...toastConfig,
    type: ${formatValue(flow.resultType)},
    title: ${formatValue(flow.resultTitle)},
    description: ${formatValue(flow.resultDescription)},
  }),
  error: () => ({ ...toastConfig, title: 'Something went wrong' }),
});
`;
    }
    const content = getContentForType(state.type);
    if (flow.kind === "update") {
      return `${head}
const id = toast.show({
  ...toastConfig,
  type: ${formatValue(state.type)},
  title: ${formatValue(content.title)},
  description: ${formatValue(content.description)},
});

setTimeout(() => {
  toast.update(id, {
    type: ${formatValue(flow.resultType)},
    title: ${formatValue(flow.resultTitle)},
    description: ${formatValue(flow.resultDescription)},
    duration: 4000,
  });
}, ${flow.afterMs});
`;
    }
    if (flow.kind === "progress") {
      const finish = flow.resultTitle
        ? `
// Before 100%: back to the timer with a result message.
toast.update(id, {
  type: ${formatValue(flow.resultType)},
  title: ${formatValue(flow.resultTitle)},
  description: ${formatValue(flow.resultDescription)},
  progress: null,
});
`
        : "";
      const last = flow.resultTitle ? flow.steps - 1 : flow.steps;
      return `${head}
const id = toast.show({
  ...toastConfig,
  type: ${formatValue(state.type)},
  title: ${formatValue(content.title)},
  description: ${formatValue(content.description)},
  progress: 0,
});

for (let step = 1; step <= ${last}; step++) {
  await doWork(step);
  // 0..1; reaching 1 dismisses the toast.
  toast.update(id, { progress: step / ${flow.steps} });
}
${finish}`;
    }
    return `${head}
for (const title of ${formatValue(flow.titles)}) {
  toast.show({
    ...toastConfig,
    type: ${formatValue(state.type)},
    title,
    description: ${formatValue(content.description)},
  });
}
`;
  }

  // Each scenario is a complete setup on top of the defaults: nothing from
  // the previous scenario (position, look, width…) carries over.
  function applyScenario(patch: Partial<PlaygroundState>) {
    Object.assign(state, createDefaultState(), patch);
    lastId.value = null;
  }

  // How many options differ from the library defaults; shown next to Reset.
  const changedCount = computed(
    () => buildSharedOptionLines(state.type).length,
  );

  // Static, non-interactive render of the current setup for the preview.
  const previewToast = computed(() => {
    const { onMount, onUnmount, onClick, onClose, ...options } =
      baseConfig.value;
    void onMount;
    void onUnmount;
    void onClick;
    void onClose;
    const css = cssFor(state.type);
    return {
      ...options,
      ...(css ? { css } : {}),
      id: "studio-preview",
      type: state.type,
      ...getContentForType(state.type),
      // Shown (frozen at 70% in the preview) whenever the real toast has one.
      progressBar: state.progressBar && state.duration > 0,
      duration: state.duration > 0 ? state.duration : Infinity,
      swipeToDismiss: false,
      pauseOnHover: false,
    };
  });

  /* ----- keyboard shortcuts ----- */

  function isTypingTarget(event: KeyboardEvent) {
    const target = event.target as HTMLElement | null;
    if (!target) {
      return false;
    }
    const tag = target.tagName;
    return (
      tag === "INPUT" ||
      tag === "TEXTAREA" ||
      tag === "SELECT" ||
      target.isContentEditable ||
      target.closest("[role='dialog']") !== null
    );
  }

  function onKeydown(event: KeyboardEvent) {
    if (
      event.metaKey ||
      event.ctrlKey ||
      event.altKey ||
      isTypingTarget(event)
    ) {
      return;
    }
    const key = event.key.toLowerCase();
    if (key !== "r" && isResetArmed.value) {
      disarmReset();
    }
    if (key === "t") {
      event.preventDefault();
      replay();
    } else if (key === "u") {
      event.preventDefault();
      updateLast();
    } else if (key === "d") {
      event.preventDefault();
      dismissAll();
    } else if (key === "r") {
      event.preventDefault();
      requestResetFromKeyboard();
    }
  }

  /* ----- lifecycle ----- */

  onMounted(function () {
    try {
      hydrateFromQuery();
    } catch {
      // Ignore malformed share state.
    }
    window.addEventListener("keydown", onKeydown);
    // Drop the "last toast" reference as soon as that toast is gone.
    unsubscribeFromStore = toast.subscribe(function (current) {
      if (lastId.value && !isLiveToastId(lastId.value, current)) {
        lastId.value = null;
      }
    });
    // Duplicate, update and timer-reset signals from the store.
    unsubscribeFromEvents = toast.subscribeEvents(function (event) {
      recordEvent(`event: ${event.kind}`, event);
    });
  });

  onBeforeUnmount(function () {
    window.removeEventListener("keydown", onKeydown);
    unsubscribeFromStore?.();
    unsubscribeFromEvents?.();
    clearTimeout(resetArmTimer);
    clearTimeout(noticeTimer);
  });

  // The preview panel is small; give its toasts more room from the edge.
  watch(
    () => state.containerId,
    (container) => {
      if (
        container === "panel" &&
        sameLength(state.offset, snippetDefaults.offset)
      ) {
        state.offset = 32;
      } else if (container === "window" && sameLength(state.offset, 32)) {
        state.offset = fromPx(snippetDefaults.offset);
      }
    },
  );

  watch(
    () => state.queue,
    function (enabled) {
      if (!enabled && queuePaused.value) {
        resumeQueue();
      }
    },
  );

  return {
    state,
    activeLook,
    queuePaused,
    lastId,
    eventLog,
    unreadEvents,
    notice,
    codeSnippet,
    previewToast,
    applyScenario,
    describe,
    replay,
    playFlow,
    currentFlow,
    isDescribing,
    recordEvent,
    sharedFromLink,
    changedKeys,
    changedCount,
    push,
    pushBurst,
    updateLast,
    dismissAll,
    pauseQueue,
    resumeQueue,
    reset,
    addButton,
    removeButton,
    clearEventLog,
    buildShareLink,
    flashNotice,
  };
}

export type Playground = ReturnType<typeof createPlayground>;

const playgroundKey: InjectionKey<Playground> = Symbol("playground");

export function providePlayground(): Playground {
  const playground = createPlayground();
  provide(playgroundKey, playground);
  return playground;
}

export function usePlayground(): Playground {
  const playground = inject(playgroundKey);
  if (!playground) {
    throw new Error("usePlayground() must be used inside the playground.");
  }
  return playground;
}
