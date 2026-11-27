<script setup lang="ts">
import "highlight.js/styles/atom-one-dark.css";
import {
  computed,
  defineAsyncComponent,
  nextTick,
  onBeforeUnmount,
  onMounted,
  ref,
  shallowRef,
  watch,
} from "vue";
import {
  toast,
  type ToastAlignment,
  type ToastContext,
  type ToastProgressAlignment,
} from "vue-toastflow";
import type { BooleanString, Mapping } from "@giscus/vue";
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
import ActionsFooter from "../components/ActionsFooter.vue";
import BehaviorCard from "../components/cards/BehaviorCard.vue";
import ContentCard from "../components/card/EventsCard.vue";
import PositionCard from "../components/cards/PositionCard.vue";
import TimingLayoutCard from "../components/cards/TimingLimitsCard.vue";
import Button from "../components/Button.vue";
import Modal from "../components/Modal.vue";
import type { PlaygroundButton } from "~/types/playground-types";

const props = withDefaults(
  defineProps<{
    themeMode?: "light" | "dark";
  }>(),
  {
    themeMode: "light",
  },
);

type EventLogEntry = {
  id: string;
  label: string;
  timestamp: string;
  detail: string;
  highlighted?: string;
};

type PublicRuntimeGiscus = {
  repo?: string;
  repoId?: string;
  category?: string;
  categoryId?: string;
  mapping?: string;
  theme?: string;
  themeLight?: string;
  themeDark?: string;
  strict?: string;
};

// Loaded on demand so the giscus bundle stays out of the playground chunk
// when feedback is not configured.
const Giscus = defineAsyncComponent(() => import("@giscus/vue"));

const runtimeConfig = useRuntimeConfig();
// SSR fallback: derive the library defaults from a throwaway store instead of
// duplicating them. Only evaluated on the server — the client reads the live
// store installed by the plugin.
const config = import.meta.client
  ? toast.getConfig()
  : createToastStore().getConfig();
// Baseline used by the live-code snippet: only options the user changed
// away from these values are printed.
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
  swipeDirection: (typeof config.swipeDirection === "string"
    ? config.swipeDirection
    : "right") as ToastSwipeDirection,
  supportHtml: config.supportHtml,
  showCreatedAt: config.showCreatedAt,
} as const;
const hasWindow = typeof window !== "undefined";
const MAX_LOG_ENTRIES = 80;
const RESET_CONFIRM_MS = 2000;
const VALID_POSITIONS = new Set<ToastPosition>([
  "top-left",
  "top-center",
  "top-right",
  "bottom-left",
  "bottom-center",
  "bottom-right",
]);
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
const MAX_SHARED_BUTTONS = 10;
const MAX_SHARED_STRING_LENGTH = 500;
const ONBOARDING_STORAGE_KEY = "toastflow-playground-onboarding-v1";
const LAST_TOAST_ID_SWEEP_MS = 2400;
const OPEN_LOG_SWEEP_MS = 2400;
const ONBOARDING_SPOTLIGHT_PADDING = 8;
const ONBOARDING_SPOTLIGHT_RADIUS = 16;

type OnboardingStepId = "cards" | "actions" | "log" | "feedback";
type OnboardingStep = {
  id: OnboardingStepId;
  title: string;
  description: string;
};
type OnboardingSpotlightRect = {
  x: number;
  y: number;
  width: number;
  height: number;
  radius: number;
};

const giscusRuntime = (runtimeConfig.public.giscus ??
  {}) as PublicRuntimeGiscus;
const giscusConfig = {
  repo: giscusRuntime.repo ?? "",
  repoId: giscusRuntime.repoId ?? "",
  category: giscusRuntime.category ?? "",
  categoryId: giscusRuntime.categoryId ?? "",
  mapping: (giscusRuntime.mapping ?? "pathname") as Mapping,
  theme: giscusRuntime.theme ?? "light",
  strict: (giscusRuntime.strict ?? "0") as BooleanString,
};

const hasGiscusConfig = computed(function () {
  return Boolean(
    giscusConfig.repo &&
    giscusConfig.repoId &&
    giscusConfig.category &&
    giscusConfig.categoryId,
  );
});

const giscusTheme = computed(function () {
  const lightTheme = giscusRuntime.themeLight ?? giscusConfig.theme ?? "light";
  const darkTheme = giscusRuntime.themeDark ?? "dark_dimmed";
  return props.themeMode === "dark" ? darkTheme : lightTheme;
});

/* ----- reactive state ----- */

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

const DEFAULT_BUTTON_HTML =
  '<svg xmlns="http://www.w3.org/2000/svg" width="12" height="12" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" class="icon icon-tabler icons-tabler-outline icon-tabler-info-circle"><path stroke="none" d="M0 0h24v24H0z" fill="none"/><path d="M3 12a9 9 0 1 0 18 0a9 9 0 0 0-18 0"/><path d="M12 9h.01"/><path d="M11 12h1v4h1"/></svg>';

function createDefaultButtons(): PlaygroundButton[] {
  return [
    createPlaygroundButton({ value: "Undo", dismissAfterClick: true }),
    createPlaygroundButton({ mode: "html", value: DEFAULT_BUTTON_HTML }),
  ];
}

// Single source of truth for the initial state and for "Reset".
function createDefaultState() {
  return {
    ...snippetDefaults,
    type: "success" as ToastType,

    theme: "",
    accentColor: "",
    bg: "",

    simulateFailure: false,

    enableButtons: false,
    buttonsAlignment: "bottom-right" as ToastButtonsAlignment,
    buttonsLayout: "row" as ToastButtonsLayout,
    buttonsGap: "",
    buttonsContentGap: "",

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

const initialState = createDefaultState();

const position = ref<ToastPosition>(initialState.position);
const alignment = ref<ToastAlignment>(initialState.alignment);
const progressAlignment = ref<ToastProgressAlignment>(
  initialState.progressAlignment,
);
const type = ref<ToastType>(initialState.type);

const offset = ref(initialState.offset);
const gap = ref(initialState.gap);
const zIndex = ref(initialState.zIndex);
const width = ref(initialState.width);
const overflowScroll = ref(initialState.overflowScroll);
const queue = ref(initialState.queue);
const queuePaused = ref(false);

const duration = ref(initialState.duration);
const maxVisible = ref(initialState.maxVisible);

const preventDuplicates = ref(initialState.preventDuplicates);
const order = ref<ToastOrder>(initialState.order);

const progressBar = ref(initialState.progressBar);
const pauseOnHover = ref(initialState.pauseOnHover);
const pauseStrategy = ref<PauseStrategy>(initialState.pauseStrategy);

const closeButton = ref(initialState.closeButton);
const showIcon = ref(initialState.showIcon);
const closeOnClick = ref(initialState.closeOnClick);
const swipeToDismiss = ref(initialState.swipeToDismiss);
const swipeDirection = ref<ToastSwipeDirection>(initialState.swipeDirection);

const supportHtml = ref(initialState.supportHtml);

const showCreatedAt = ref(initialState.showCreatedAt);

const theme = ref(initialState.theme);
const accentColor = ref(initialState.accentColor);
const bg = ref(initialState.bg);

const simulateFailure = ref(initialState.simulateFailure);

const enableButtons = ref(initialState.enableButtons);
const buttonsAlignment = ref<ToastButtonsAlignment>(
  initialState.buttonsAlignment,
);
const buttonsLayout = ref<ToastButtonsLayout>(initialState.buttonsLayout);
const buttonsGap = ref(initialState.buttonsGap);
const buttonsContentGap = ref(initialState.buttonsContentGap);
const playgroundButtons = ref<PlaygroundButton[]>(createDefaultButtons());

const useOnMount = ref(initialState.useOnMount);
const useOnUnmount = ref(initialState.useOnUnmount);
const useOnClick = ref(initialState.useOnClick);
const useOnClose = ref(initialState.useOnClose);

const title = ref(initialState.title);
const description = ref(initialState.description);
const fallbackTitle = ref(initialState.fallbackTitle);
const fallbackDescription = ref(initialState.fallbackDescription);

const isLogModalOpen = ref(false);
const eventLog = ref<EventLogEntry[]>([]);
const isFeedbackModalOpen = ref(false);
const copyCodeLabel = ref("Copy code");
const copyShareLabel = ref("Copy share link");
const cardsRegionRef = ref<HTMLElement | null>(null);
const actionsDesktopRef = shallowRef<HTMLElement | null>(null);
const actionsMobileRef = shallowRef<HTMLElement | null>(null);
const isOnboardingOpen = ref(false);
const onboardingStepIndex = ref(0);
const isDesktopLayout = ref(false);
const onboardingViewport = ref({ width: 0, height: 0 });
const onboardingSpotlightRect = ref<OnboardingSpotlightRect | null>(null);
const lastIdSweepActive = ref(false);
const openLogSweepActive = ref(false);
const isResetArmed = ref(false);
const updateLastHint = ref("");
const shortcutKeys = computed(function () {
  return [
    { key: "T", label: "Push" },
    { key: "D", label: "Dismiss all" },
    {
      key: "R",
      label: isResetArmed.value ? "Press again to confirm reset" : "Reset",
    },
  ];
});
const keycapClass =
  "inline-flex h-6 items-center justify-center rounded-md border border-slate-300 bg-slate-50 px-2 text-[0.7rem] font-semibold text-slate-800 dark:border-slate-600 dark:bg-slate-800/80 dark:text-slate-100";
let lastIdSweepTimer: ReturnType<typeof setTimeout> | undefined;
let openLogSweepTimer: ReturnType<typeof setTimeout> | undefined;
let resetArmTimer: ReturnType<typeof setTimeout> | undefined;
let unsubscribeFromStore: (() => void) | undefined;

const lastId = ref<ToastId | null>(null);

const isAnyModalOpen = computed(function () {
  return (
    isLogModalOpen.value || isFeedbackModalOpen.value || isOnboardingOpen.value
  );
});

const onboardingSteps = computed<OnboardingStep[]>(function () {
  const steps: OnboardingStep[] = [
    {
      id: "cards",
      title: "Configure options",
      description:
        "Use these cards to tune position, behavior, timing, and content for each toast.",
    },
    {
      id: "actions",
      title: "Trigger actions",
      description:
        "Push toasts, update the latest toast, pause queue processing, or reset everything.",
    },
    {
      id: "log",
      title: "Inspect events",
      description:
        "Open the log panel to inspect lifecycle hooks and debug callbacks in real time.",
    },
  ];

  if (hasGiscusConfig.value) {
    steps.push({
      id: "feedback",
      title: "Send feedback",
      description:
        "We would appreciate it if you could share your feedback with us, it would be very helpful. Thank you! :)",
    });
  }

  return steps;
});

const activeOnboardingStep = computed<OnboardingStep | null>(function () {
  return onboardingSteps.value[onboardingStepIndex.value] ?? null;
});

const onboardingProgressLabel = computed(function () {
  if (!activeOnboardingStep.value || !onboardingSteps.value.length) {
    return "";
  }

  return `${onboardingStepIndex.value + 1} / ${onboardingSteps.value.length}`;
});

const isFirstOnboardingStep = computed(function () {
  return onboardingStepIndex.value === 0;
});

const isLastOnboardingStep = computed(function () {
  return onboardingStepIndex.value >= onboardingSteps.value.length - 1;
});

function isOnboardingStep(stepId: OnboardingStepId) {
  return isOnboardingOpen.value && activeOnboardingStep.value?.id === stepId;
}

const cardsTourClass = computed(function () {
  return isOnboardingStep("cards") ? "tour-target-active" : "";
});

const actionsTourClass = computed(function () {
  return isOnboardingStep("actions") ? "tour-target-active" : "";
});

const openLogButtonTourClass = computed(function () {
  const classes: string[] = [];

  if (isOnboardingStep("log")) {
    classes.push("tour-target-active");
  }

  if (openLogSweepActive.value) {
    classes.push("open-log-attention");
  }

  return classes.join(" ");
});

const feedbackButtonTourClass = computed(function () {
  return isOnboardingStep("feedback") ? "tour-target-active" : "";
});

type OverlayRect = {
  x: number;
  y: number;
  width: number;
  height: number;
};

function px(value: number) {
  return `${Math.max(0, Math.round(value))}px`;
}

function toOverlayStyle(rect: OverlayRect) {
  return {
    left: px(rect.x),
    top: px(rect.y),
    width: px(rect.width),
    height: px(rect.height),
  };
}

const onboardingSpotlightMaskStyle = computed(function () {
  const spotlight = onboardingSpotlightRect.value;

  if (!spotlight || !isOnboardingOpen.value) {
    return { display: "none" };
  }

  return {
    ...toOverlayStyle({
      x: spotlight.x,
      y: spotlight.y,
      width: spotlight.width,
      height: spotlight.height,
    }),
    borderRadius: px(spotlight.radius),
    boxShadow: "0 0 0 200vmax rgb(15 23 42 / 0.58)",
  };
});

/* ----- helpers ----- */

function defaultTitleForType(t: ToastType): string {
  if (t === "loading") {
    return "Working on it";
  }
  if (t === "success") {
    return "Saved";
  }
  if (t === "error") {
    return "Something went wrong";
  }
  if (t === "warning") {
    return "Heads up";
  }
  if (t === "custom") {
    return "Custom toast";
  }
  return "Information";
}

function defaultDescriptionForType(t: ToastType): string {
  if (t === "loading") {
    return "Hang tight while we finish this task.";
  }
  if (t === "success") {
    return "Your changes have been stored.";
  }
  if (t === "error") {
    return "Check the console for more details.";
  }
  if (t === "warning") {
    return "Please double-check your input.";
  }
  if (t === "custom") {
    return "Style it with a theme or CSS overrides.";
  }
  return "This is just an informational toast.";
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

function ensureContent(
  titleValue: string,
  descriptionValue: string,
  fallbackTitleValue: string,
  fallbackDescriptionValue: string,
  shouldWarn: boolean,
) {
  const hasTitle = titleValue.trim().length > 0;
  const hasDescription = descriptionValue.trim().length > 0;

  if (hasTitle || hasDescription) {
    return { title: titleValue, description: descriptionValue };
  }

  if (shouldWarn) {
    console.warn(
      "[toastflow playground] At least one of title/description is required. Applying defaults.",
    );
  }
  return { title: fallbackTitleValue, description: fallbackDescriptionValue };
}

// `shouldWarn` is only set from user actions (push) — the snippet computed
// calls this on every recompute and must stay silent.
function getContentForType(targetType: ToastType, shouldWarn = false) {
  const resolvedTitle = resolveContent(
    title.value,
    defaultTitleForType(targetType),
    fallbackTitle.value,
  );
  const resolvedDescription = resolveContent(
    description.value,
    defaultDescriptionForType(targetType),
    fallbackDescription.value,
  );

  return ensureContent(
    resolvedTitle,
    resolvedDescription,
    defaultTitleForType(targetType),
    defaultDescriptionForType(targetType),
    shouldWarn,
  );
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
    // eslint-disable-next-line
  } catch (error) {
    return String(detail);
  }
}

function recordEvent(label: string, detail: unknown) {
  const entry: EventLogEntry = {
    id: `evt-${Date.now()}-${Math.random().toString(16).slice(2)}`,
    label,
    timestamp: new Date().toLocaleTimeString(),
    detail: formatLogDetail(detail),
  };
  eventLog.value = [entry, ...eventLog.value].slice(0, MAX_LOG_ENTRIES);

  if (!isLogModalOpen.value) {
    void restartOpenLogAttention();
  }
}

function clearEventLog() {
  eventLog.value = [];
}

async function restartLastToastIdHighlight() {
  if (lastIdSweepTimer) {
    clearTimeout(lastIdSweepTimer);
  }

  // Toggle off first so the same class can restart even on rapid consecutive updates.
  lastIdSweepActive.value = false;
  await nextTick();

  lastIdSweepActive.value = true;
  lastIdSweepTimer = setTimeout(function () {
    lastIdSweepActive.value = false;
  }, LAST_TOAST_ID_SWEEP_MS);
}

async function restartOpenLogAttention() {
  if (openLogSweepTimer) {
    clearTimeout(openLogSweepTimer);
  }

  // Toggle off first so the same class can restart even on rapid consecutive events.
  openLogSweepActive.value = false;
  await nextTick();

  openLogSweepActive.value = true;
  openLogSweepTimer = setTimeout(function () {
    openLogSweepActive.value = false;
  }, OPEN_LOG_SWEEP_MS);
}

function updateDesktopLayoutFlag() {
  if (!hasWindow || !window.matchMedia) {
    isDesktopLayout.value = false;
    return;
  }

  isDesktopLayout.value = window.matchMedia("(min-width: 1024px)").matches;
}

function getActiveOnboardingTargetElement() {
  if (!activeOnboardingStep.value) {
    return null;
  }

  if (activeOnboardingStep.value.id === "cards") {
    return cardsRegionRef.value;
  }

  if (activeOnboardingStep.value.id === "actions") {
    return isDesktopLayout.value
      ? actionsDesktopRef.value
      : actionsMobileRef.value;
  }

  if (activeOnboardingStep.value.id === "log") {
    return document.getElementById("events-open-log-button");
  }

  if (activeOnboardingStep.value.id === "feedback") {
    return document.getElementById("feedback-trigger-button");
  }

  return null;
}

function getVisibleActionsFooterElement() {
  if (!hasWindow) {
    return null;
  }

  const isVisible = function (element: HTMLElement | null) {
    if (!element) {
      return false;
    }

    const rect = element.getBoundingClientRect();
    const style = window.getComputedStyle(element);

    return (
      rect.width > 0 &&
      rect.height > 0 &&
      style.display !== "none" &&
      style.visibility !== "hidden" &&
      style.opacity !== "0"
    );
  };

  if (isVisible(actionsDesktopRef.value)) {
    return actionsDesktopRef.value;
  }

  if (isVisible(actionsMobileRef.value)) {
    return actionsMobileRef.value;
  }

  return null;
}

function updateOnboardingSpotlight() {
  if (!hasWindow) {
    return;
  }

  const viewportWidth =
    window.innerWidth || document.documentElement.clientWidth;
  const viewportHeight =
    window.innerHeight || document.documentElement.clientHeight;
  onboardingViewport.value = { width: viewportWidth, height: viewportHeight };

  if (!isOnboardingOpen.value) {
    onboardingSpotlightRect.value = null;
    return;
  }

  const target = getActiveOnboardingTargetElement();
  if (!target) {
    onboardingSpotlightRect.value = null;
    return;
  }

  const rect = target.getBoundingClientRect();
  const paddedLeft = Math.max(0, rect.left - ONBOARDING_SPOTLIGHT_PADDING);
  const paddedTop = Math.max(0, rect.top - ONBOARDING_SPOTLIGHT_PADDING);
  const paddedRight = Math.min(
    viewportWidth,
    rect.right + ONBOARDING_SPOTLIGHT_PADDING,
  );
  let paddedBottom = Math.min(
    viewportHeight,
    rect.bottom + ONBOARDING_SPOTLIGHT_PADDING,
  );

  if (activeOnboardingStep.value?.id === "cards") {
    const footerElement = getVisibleActionsFooterElement();
    if (footerElement) {
      const footerRect = footerElement.getBoundingClientRect();
      paddedBottom = Math.min(
        paddedBottom,
        Math.max(0, footerRect.top - ONBOARDING_SPOTLIGHT_PADDING),
      );
    }
  }

  const width = Math.max(0, paddedRight - paddedLeft);
  const height = Math.max(0, paddedBottom - paddedTop);

  if (width <= 1 || height <= 1) {
    onboardingSpotlightRect.value = null;
    return;
  }

  onboardingSpotlightRect.value = {
    x: paddedLeft,
    y: paddedTop,
    width,
    height,
    radius: ONBOARDING_SPOTLIGHT_RADIUS,
  };
}

function scrollActiveOnboardingTargetIntoView() {
  if (!hasWindow || !isOnboardingOpen.value) {
    return;
  }

  const target = getActiveOnboardingTargetElement();
  if (!target) {
    return;
  }

  const rect = target.getBoundingClientRect();
  const viewportWidth =
    window.innerWidth || document.documentElement.clientWidth;
  const viewportHeight =
    window.innerHeight || document.documentElement.clientHeight;
  const margin = 48;

  const isInsideViewport =
    rect.top >= margin &&
    rect.left >= margin &&
    rect.bottom <= viewportHeight - margin &&
    rect.right <= viewportWidth - margin;

  if (!isInsideViewport) {
    target.scrollIntoView({
      behavior: "smooth",
      block: "center",
      inline: "nearest",
    });
  }
}

function persistOnboardingState(value: "done" | "skipped") {
  if (!hasWindow) {
    return;
  }

  window.localStorage.setItem(ONBOARDING_STORAGE_KEY, value);
}

function closeOnboarding(
  markAsSeen: boolean,
  state: "done" | "skipped" = "done",
) {
  isOnboardingOpen.value = false;
  onboardingStepIndex.value = 0;

  if (markAsSeen) {
    persistOnboardingState(state);
  }
}

function startOnboarding(force = false) {
  if (!hasWindow) {
    return;
  }

  if (!force && window.localStorage.getItem(ONBOARDING_STORAGE_KEY)) {
    return;
  }

  onboardingStepIndex.value = 0;
  isOnboardingOpen.value = true;
}

function skipOnboarding() {
  closeOnboarding(true, "skipped");
}

function goToPreviousOnboardingStep() {
  if (onboardingStepIndex.value === 0) {
    return;
  }

  onboardingStepIndex.value -= 1;
}

function goToNextOnboardingStep() {
  if (isLastOnboardingStep.value) {
    closeOnboarding(true, "done");
    return;
  }

  onboardingStepIndex.value += 1;
}

/* ----- computed config for show() ----- */

const buttonsConfig = computed(function ():
  ToastOptions["buttons"] | undefined {
  if (!enableButtons.value) {
    return undefined;
  }

  const buttons = playgroundButtons.value
    .filter((button) => button.value.trim().length > 0)
    .map(function (button): ToastButton {
      const base = {
        id: button.id,
        className: button.className.trim() || undefined,
        ariaLabel: button.ariaLabel.trim() || undefined,
        dismissOnClick: button.dismissOnClick,
        dismissAfterClick: button.dismissAfterClick,
        onClick(ctx: ToastContext) {
          console.log("[vue-toastflow] button.onClick", ctx);
          recordEvent("button.onClick", ctx);
        },
      };

      if (button.mode === "html") {
        return { ...base, html: button.value };
      }

      return { ...base, label: button.value };
    });

  if (!buttons.length) {
    return undefined;
  }

  return {
    alignment: buttonsAlignment.value,
    layout: buttonsLayout.value,
    buttons,
    gap: buttonsGap.value.trim() || undefined,
    contentGap: buttonsContentGap.value.trim() || undefined,
  };
});

const cssOverrides = computed(function (): ToastCSSOverrides | undefined {
  const overrides: ToastCSSOverrides = {};
  if (accentColor.value.trim()) {
    overrides.accentColor = accentColor.value.trim();
  }
  if (bg.value.trim()) {
    overrides.bg = bg.value.trim();
  }
  return Object.keys(overrides).length ? overrides : undefined;
});

const baseConfig = computed<Partial<ToastOptions>>(function () {
  const reactiveConfig: Partial<ToastOptions> = {
    offset: offset.value,
    gap: gap.value,
    zIndex: zIndex.value,
    width: width.value,
    overflowScroll: overflowScroll.value,
    queue: queue.value,

    duration: duration.value,
    maxVisible: maxVisible.value,
    position: position.value,
    alignment: alignment.value,
    progressAlignment: progressAlignment.value,

    preventDuplicates: preventDuplicates.value,
    order: order.value,

    progressBar: progressBar.value,
    pauseOnHover: pauseOnHover.value,
    pauseStrategy: pauseStrategy.value,

    animation: {
      name: config.animation.name,
      bump: config.animation.bump,
      clearAll: config.animation.clearAll,
    },

    closeButton: closeButton.value,
    showIcon: showIcon.value,
    closeOnClick: closeOnClick.value,
    swipeToDismiss: swipeToDismiss.value,
    swipeDirection: swipeDirection.value,

    supportHtml: supportHtml.value,

    showCreatedAt: showCreatedAt.value,
  };

  if (theme.value.trim()) {
    reactiveConfig.theme = theme.value.trim();
  }

  if (cssOverrides.value) {
    reactiveConfig.css = cssOverrides.value;
  }

  if (buttonsConfig.value) {
    reactiveConfig.buttons = buttonsConfig.value;
  }

  if (useOnMount.value) {
    reactiveConfig.onMount = function (ctx: ToastContext) {
      console.log("[vue-toastflow] onMount", ctx);
      recordEvent("onMount", ctx);
    };
  }

  if (useOnUnmount.value) {
    reactiveConfig.onUnmount = function (ctx: ToastContext) {
      console.log("[vue-toastflow] onUnmount", ctx);
      recordEvent("onUnmount", ctx);
    };
  }

  if (useOnClick.value) {
    reactiveConfig.onClick = function (ctx: ToastContext, event: MouseEvent) {
      console.log("[vue-toastflow] onClick", ctx, event);
      recordEvent("onClick", summarizeClick(ctx, event));
    };
  }

  if (useOnClose.value) {
    reactiveConfig.onClose = function (ctx: ToastContext) {
      console.log("[vue-toastflow] onClose", ctx);
      recordEvent("onClose", ctx);
    };
  }

  return reactiveConfig;
});

/* ----- actions ----- */

function pushLoading() {
  const loadingContent = getContentForType("loading", true);
  const successContent = getContentForType("success");
  const errorContent = getContentForType("error");
  const shouldFail = simulateFailure.value;

  const task = new Promise<string>(function (resolve, reject) {
    setTimeout(function () {
      if (shouldFail) {
        reject(new Error("Promise rejected"));
      } else {
        resolve("done");
      }
    }, 1500);
  });

  const pending = toast.loading(task, {
    loading: {
      ...baseConfig.value,
      ...loadingContent,
    },
    success() {
      return {
        ...baseConfig.value,
        ...successContent,
      };
    },
    error(error: unknown) {
      const message =
        error instanceof Error && error.message
          ? error.message
          : errorContent.description;
      return {
        ...baseConfig.value,
        ...errorContent,
        description: message,
      };
    },
  });

  lastId.value = pending.toastId;
  restartLastToastIdHighlight();
  recordEvent("toast.loading", { id: pending.toastId });
}

function push(typeOverride?: ToastType) {
  const toastType = typeOverride ?? type.value;

  if (toastType === "loading") {
    pushLoading();
    return;
  }

  const content = getContentForType(toastType, true);

  lastId.value = toast.show({
    ...baseConfig.value,
    type: toastType,
    ...content,
  });
  restartLastToastIdHighlight();
  recordEvent("toast.show", { id: lastId.value, type: toastType });
}

function pushBurst() {
  for (let i = 0; i < 5; i += 1) {
    push(type.value);
  }
}

// A toast is "live" while it is still visible (not animating out) or queued.
function isLiveToastId(id: ToastId, state: ToastState = toast.getState()) {
  return (
    state.toasts.some(
      (t) => t.id === id && t.phase !== "leaving" && t.phase !== "clear-all",
    ) || state.queue.some((t) => t.id === id)
  );
}

function syncLastIdWithState(state: ToastState) {
  if (lastId.value && !isLiveToastId(lastId.value, state)) {
    lastId.value = null;
  }
}

function updateLast() {
  if (!lastId.value || !isLiveToastId(lastId.value)) {
    lastId.value = null;
    setTemporaryLabel(updateLastHint, "No live toast to update");
    return;
  }

  const updatedTitle = resolveContent(
    title.value,
    "Updated toast",
    fallbackTitle.value,
  );
  const updatedDescription = resolveContent(
    description.value,
    "This toast was updated from the Toastflow playground.",
    fallbackDescription.value,
  );

  toast.update(lastId.value, {
    ...baseConfig.value,
    title: updatedTitle ? `${updatedTitle} (updated)` : "",
    description: updatedDescription,
  });
  recordEvent("toast.update", { id: lastId.value });
}

function resetToDefaults() {
  const defaults = createDefaultState();

  position.value = defaults.position;
  alignment.value = defaults.alignment;
  progressAlignment.value = defaults.progressAlignment;
  type.value = defaults.type;

  offset.value = defaults.offset;
  gap.value = defaults.gap;
  zIndex.value = defaults.zIndex;
  width.value = defaults.width;
  overflowScroll.value = defaults.overflowScroll;
  queue.value = defaults.queue;

  duration.value = defaults.duration;
  maxVisible.value = defaults.maxVisible;

  preventDuplicates.value = defaults.preventDuplicates;
  order.value = defaults.order;

  progressBar.value = defaults.progressBar;
  pauseOnHover.value = defaults.pauseOnHover;
  pauseStrategy.value = defaults.pauseStrategy;

  closeButton.value = defaults.closeButton;
  showIcon.value = defaults.showIcon;
  closeOnClick.value = defaults.closeOnClick;
  swipeToDismiss.value = defaults.swipeToDismiss;
  swipeDirection.value = defaults.swipeDirection;

  supportHtml.value = defaults.supportHtml;
  showCreatedAt.value = defaults.showCreatedAt;

  theme.value = defaults.theme;
  accentColor.value = defaults.accentColor;
  bg.value = defaults.bg;

  simulateFailure.value = defaults.simulateFailure;

  resumeQueueProcessing();

  enableButtons.value = defaults.enableButtons;
  buttonsAlignment.value = defaults.buttonsAlignment;
  buttonsLayout.value = defaults.buttonsLayout;
  buttonsGap.value = defaults.buttonsGap;
  buttonsContentGap.value = defaults.buttonsContentGap;
  playgroundButtons.value = createDefaultButtons();

  useOnMount.value = defaults.useOnMount;
  useOnUnmount.value = defaults.useOnUnmount;
  useOnClick.value = defaults.useOnClick;
  useOnClose.value = defaults.useOnClose;

  title.value = defaults.title;
  description.value = defaults.description;
  fallbackTitle.value = defaults.fallbackTitle;
  fallbackDescription.value = defaults.fallbackDescription;

  lastId.value = null;
  disarmReset();
}

function disarmReset() {
  if (resetArmTimer) {
    clearTimeout(resetArmTimer);
    resetArmTimer = undefined;
  }
  isResetArmed.value = false;
}

// Keyboard reset requires two presses within RESET_CONFIRM_MS so a stray "R"
// cannot wipe the configuration.
function requestResetFromKeyboard() {
  if (isResetArmed.value) {
    resetToDefaults();
    return;
  }

  isResetArmed.value = true;
  resetArmTimer = setTimeout(disarmReset, RESET_CONFIRM_MS);
}

function pauseQueueProcessing() {
  toast.pauseQueue();
  queuePaused.value = true;
}

function resumeQueueProcessing() {
  toast.resumeQueue();
  queuePaused.value = false;
}

function addPlaygroundButton() {
  playgroundButtons.value = [
    ...playgroundButtons.value,
    createPlaygroundButton(),
  ];
}

function removePlaygroundButton(id: string) {
  playgroundButtons.value = playgroundButtons.value.filter(
    (button) => button.id !== id,
  );
}

function updatePlaygroundButton(
  id: string,
  updates: Partial<PlaygroundButton>,
) {
  playgroundButtons.value = playgroundButtons.value.map((button) =>
    button.id === id ? { ...button, ...updates } : button,
  );
}

/* ----- query params / sharing ----- */

const shareableState = computed(function () {
  return {
    position: position.value,
    alignment: alignment.value,
    progressAlignment: progressAlignment.value,
    type: type.value,
    offset: offset.value,
    gap: gap.value,
    zIndex: zIndex.value,
    width: width.value,
    overflowScroll: overflowScroll.value,
    queue: queue.value,
    duration: duration.value,
    maxVisible: maxVisible.value,
    preventDuplicates: preventDuplicates.value,
    order: order.value,
    progressBar: progressBar.value,
    pauseOnHover: pauseOnHover.value,
    pauseStrategy: pauseStrategy.value,
    closeButton: closeButton.value,
    showIcon: showIcon.value,
    closeOnClick: closeOnClick.value,
    swipeToDismiss: swipeToDismiss.value,
    swipeDirection: swipeDirection.value,
    showCreatedAt: showCreatedAt.value,
    theme: theme.value,
    accentColor: accentColor.value,
    bg: bg.value,
    simulateFailure: simulateFailure.value,
    enableButtons: enableButtons.value,
    buttonsAlignment: buttonsAlignment.value,
    buttonsLayout: buttonsLayout.value,
    buttonsGap: buttonsGap.value,
    buttonsContentGap: buttonsContentGap.value,
    buttons: playgroundButtons.value,
    title: title.value,
    description: description.value,
    fallbackTitle: fallbackTitle.value,
    fallbackDescription: fallbackDescription.value,
  };
});

const shareLink = computed(function () {
  if (!hasWindow) {
    return "";
  }
  const params = new URLSearchParams();
  params.set("state", JSON.stringify(shareableState.value));
  return `${window.location.origin}${window.location.pathname}?${params.toString()}`;
});

function createStateReaders(state: Record<string, unknown>) {
  function readString(value: unknown): string | undefined {
    if (typeof value !== "string") {
      return undefined;
    }
    return value.slice(0, MAX_SHARED_STRING_LENGTH);
  }

  function applyString(target: { value: string }, key: string) {
    const value = readString(state[key]);
    if (value !== undefined) {
      target.value = value;
    }
  }

  function applyBoolean(target: { value: boolean }, key: string) {
    if (typeof state[key] === "boolean") {
      target.value = state[key] as boolean;
    }
  }

  function applyNumber(target: { value: number }, key: string, min?: number) {
    const value = state[key];
    if (typeof value !== "number" || !Number.isFinite(value)) {
      return;
    }
    if (min !== undefined && value < min) {
      return;
    }
    target.value = value;
  }

  // Enum-like fields: ignore anything outside the allowed set.
  function applyEnum<T extends string>(
    target: { value: T },
    key: string,
    allowed: ReadonlySet<T>,
  ) {
    const value = state[key];
    if (typeof value === "string" && allowed.has(value as T)) {
      target.value = value as T;
    }
  }

  return { readString, applyString, applyBoolean, applyNumber, applyEnum };
}

function readSharedButtons(
  state: Record<string, unknown>,
  readString: (value: unknown) => string | undefined,
): PlaygroundButton[] {
  const safeButtons: PlaygroundButton[] = [];
  if (!Array.isArray(state.buttons)) {
    return safeButtons;
  }

  for (const entry of state.buttons.slice(0, MAX_SHARED_BUTTONS)) {
    if (!entry || typeof entry !== "object") {
      continue;
    }
    const button = entry as Record<string, unknown>;
    const value = readString(button.value)?.trim() ?? "";
    if (!value) {
      continue;
    }
    // HTML-mode buttons are always downgraded to plain-text labels.
    safeButtons.push(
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

  return safeButtons;
}

function hydrateFromQuery() {
  if (!hasWindow) {
    return;
  }
  const params = new URLSearchParams(window.location.search);
  const raw = params.get("state");
  if (!raw) {
    return;
  }

  let parsed: unknown;
  try {
    parsed = JSON.parse(raw);
  } catch (error) {
    console.warn(
      "[toastflow playground] Failed to parse state query param",
      error,
    );
    return;
  }

  if (!parsed || typeof parsed !== "object") {
    return;
  }

  const state = parsed as Record<string, unknown>;
  const { readString, applyString, applyBoolean, applyNumber, applyEnum } =
    createStateReaders(state);

  applyEnum(position, "position", VALID_POSITIONS);
  applyEnum(alignment, "alignment", VALID_ALIGNMENTS);
  applyEnum(progressAlignment, "progressAlignment", VALID_PROGRESS_ALIGNMENTS);
  applyEnum(type, "type", VALID_TOAST_TYPES);

  applyString(offset, "offset");
  applyString(gap, "gap");
  applyNumber(zIndex, "zIndex");
  applyString(width, "width");
  applyBoolean(overflowScroll, "overflowScroll");
  applyBoolean(queue, "queue");

  applyNumber(duration, "duration", 0);
  applyNumber(maxVisible, "maxVisible", 0);

  applyBoolean(preventDuplicates, "preventDuplicates");
  applyEnum(order, "order", VALID_ORDERS);

  applyBoolean(progressBar, "progressBar");
  applyBoolean(pauseOnHover, "pauseOnHover");
  applyEnum(pauseStrategy, "pauseStrategy", VALID_PAUSE_STRATEGIES);

  applyBoolean(closeButton, "closeButton");
  applyBoolean(showIcon, "showIcon");
  applyBoolean(closeOnClick, "closeOnClick");
  applyBoolean(swipeToDismiss, "swipeToDismiss");
  applyEnum(swipeDirection, "swipeDirection", VALID_SWIPE_DIRECTIONS);

  // Never restore HTML rendering from a URL — shared links must not be able
  // to inject markup into the page.
  supportHtml.value = false;
  applyBoolean(showCreatedAt, "showCreatedAt");

  applyString(theme, "theme");
  applyString(accentColor, "accentColor");
  applyString(bg, "bg");

  applyBoolean(simulateFailure, "simulateFailure");

  applyBoolean(enableButtons, "enableButtons");
  applyEnum(buttonsAlignment, "buttonsAlignment", VALID_BUTTONS_ALIGNMENTS);
  applyEnum(buttonsLayout, "buttonsLayout", VALID_BUTTONS_LAYOUTS);
  applyString(buttonsGap, "buttonsGap");
  applyString(buttonsContentGap, "buttonsContentGap");

  const sharedButtons = readSharedButtons(state, readString);
  if (sharedButtons.length) {
    playgroundButtons.value = sharedButtons;
  }

  applyString(title, "title");
  applyString(description, "description");
  applyBoolean(fallbackTitle, "fallbackTitle");
  applyBoolean(fallbackDescription, "fallbackDescription");
}

/* ----- copy helpers ----- */

function setTemporaryLabel(target: { value: string }, next: string) {
  const original = target.value;
  target.value = next;
  setTimeout(function () {
    target.value = original;
  }, 1600);
}

async function copyCodeSnippet() {
  if (!navigator.clipboard) {
    return;
  }
  await navigator.clipboard.writeText(codeSnippet.value);
  setTemporaryLabel(copyCodeLabel, "Copied!");
}

async function copyShareLink() {
  if (!navigator.clipboard || !shareLink.value) {
    return;
  }
  await navigator.clipboard.writeText(shareLink.value);
  setTemporaryLabel(copyShareLabel, "Copied!");
}

/* ----- keyboard shortcuts ----- */

function shouldIgnoreShortcut(event: KeyboardEvent) {
  const target = event.target as HTMLElement | null;
  if (!target) {
    return false;
  }
  const tag = target.tagName;
  return (
    tag === "INPUT" ||
    tag === "TEXTAREA" ||
    tag === "SELECT" ||
    target.isContentEditable
  );
}

function isButtonFocused(event: KeyboardEvent) {
  const target = event.target as HTMLElement | null;
  return target?.tagName === "BUTTON";
}

function handleOnboardingKeydown(event: KeyboardEvent): boolean {
  if (event.key === "Escape") {
    event.preventDefault();
    skipOnboarding();
    return true;
  }
  if (event.key === "ArrowLeft") {
    event.preventDefault();
    goToPreviousOnboardingStep();
    return true;
  }
  if (event.key === "ArrowRight") {
    event.preventDefault();
    goToNextOnboardingStep();
    return true;
  }
  // Let Enter activate a focused Skip/Back/Next button natively.
  if (event.key === "Enter" && !isButtonFocused(event)) {
    event.preventDefault();
    goToNextOnboardingStep();
    return true;
  }
  return false;
}

function handlePlaygroundShortcut(event: KeyboardEvent, key: string) {
  if (key === "t") {
    event.preventDefault();
    push();
  } else if (key === "d") {
    event.preventDefault();
    toast.dismissAll();
  } else if (key === "r") {
    event.preventDefault();
    requestResetFromKeyboard();
  }
}

function onKeydown(event: KeyboardEvent) {
  if (isOnboardingOpen.value && handleOnboardingKeydown(event)) {
    return;
  }

  // Playground shortcuts are inactive while any overlay owns the screen.
  if (isAnyModalOpen.value) {
    return;
  }
  if (event.metaKey || event.ctrlKey || event.altKey) {
    return;
  }
  if (shouldIgnoreShortcut(event)) {
    return;
  }

  const key = event.key.toLowerCase();
  if (key !== "r" && isResetArmed.value) {
    disarmReset();
  }
  handlePlaygroundShortcut(event, key);
}

/* ----- code snippet ----- */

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
    return JSON.stringify(value);
  }
  if (typeof value === "object" && value !== null) {
    return JSON.stringify(value, null, 2);
  }
  return String(value);
}

function buildButtonsSnippetLines() {
  if (!enableButtons.value) {
    return [];
  }

  const filteredButtons = playgroundButtons.value.filter(
    (button) => button.value.trim().length > 0,
  );
  if (!filteredButtons.length) {
    return [];
  }

  const lines: string[] = [];
  lines.push("buttons: {");
  lines.push(`  alignment: '${buttonsAlignment.value}',`);
  if (buttonsLayout.value !== "row") {
    lines.push(`  layout: '${buttonsLayout.value}',`);
  }
  if (buttonsGap.value.trim()) {
    lines.push(`  gap: '${buttonsGap.value.trim()}',`);
  }
  if (buttonsContentGap.value.trim()) {
    lines.push(`  contentGap: '${buttonsContentGap.value.trim()}',`);
  }
  lines.push("  buttons: [");

  filteredButtons.forEach(function (button) {
    lines.push("    {");
    if (button.mode === "html") {
      lines.push(`      html: '${escapeString(button.value)}',`);
    } else {
      lines.push(`      label: '${escapeString(button.value)}',`);
    }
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
    lines.push("      onClick(ctx) {");
    lines.push("        console.log('button click', ctx);");
    lines.push("      },");
    lines.push("    },");
  });

  lines.push("  ],");
  lines.push("},");
  return lines;
}

function buildCssSnippetLines() {
  const overrides = cssOverrides.value;
  if (!overrides) {
    return [];
  }

  const lines: string[] = ["css: {"];
  if (overrides.accentColor) {
    lines.push(`  accentColor: ${formatValue(overrides.accentColor)},`);
  }
  if (overrides.bg) {
    lines.push(`  bg: ${formatValue(overrides.bg)},`);
  }
  lines.push("},");
  return lines;
}

// Config lines shared by every toast (everything except type/title/description).
function buildSharedOptionLines() {
  const lines: string[] = [];
  const add = function (key: string, value: unknown, defaultValue?: unknown) {
    if (value === undefined || value === "") {
      return;
    }
    if (defaultValue !== undefined && value === defaultValue) {
      return;
    }
    lines.push(`${key}: ${formatValue(value)},`);
  };

  add("position", position.value, snippetDefaults.position);
  add("alignment", alignment.value, snippetDefaults.alignment);
  add(
    "progressAlignment",
    progressAlignment.value,
    snippetDefaults.progressAlignment,
  );
  add("offset", offset.value, snippetDefaults.offset);
  add("gap", gap.value, snippetDefaults.gap);
  add("width", width.value, snippetDefaults.width);
  add("zIndex", zIndex.value, snippetDefaults.zIndex);
  add("overflowScroll", overflowScroll.value, snippetDefaults.overflowScroll);
  add("queue", queue.value, snippetDefaults.queue);
  add("duration", duration.value, snippetDefaults.duration);
  add("maxVisible", maxVisible.value, snippetDefaults.maxVisible);
  add(
    "preventDuplicates",
    preventDuplicates.value,
    snippetDefaults.preventDuplicates,
  );
  add("order", order.value, snippetDefaults.order);
  add("progressBar", progressBar.value, snippetDefaults.progressBar);
  add("pauseOnHover", pauseOnHover.value, snippetDefaults.pauseOnHover);
  add("pauseStrategy", pauseStrategy.value, snippetDefaults.pauseStrategy);
  add("closeButton", closeButton.value, snippetDefaults.closeButton);
  add("showIcon", showIcon.value, snippetDefaults.showIcon);
  add("closeOnClick", closeOnClick.value, snippetDefaults.closeOnClick);
  add("swipeToDismiss", swipeToDismiss.value, snippetDefaults.swipeToDismiss);
  if (swipeToDismiss.value) {
    add("swipeDirection", swipeDirection.value, snippetDefaults.swipeDirection);
  }
  add("supportHtml", supportHtml.value, snippetDefaults.supportHtml);
  add("showCreatedAt", showCreatedAt.value, snippetDefaults.showCreatedAt);
  add("theme", theme.value.trim());

  lines.push(...buildCssSnippetLines());
  lines.push(...buildButtonsSnippetLines());

  if (useOnMount.value) {
    lines.push("onMount(ctx) { console.log('onMount', ctx); },");
  }
  if (useOnUnmount.value) {
    lines.push("onUnmount(ctx) { console.log('onUnmount', ctx); },");
  }
  if (useOnClick.value) {
    lines.push("onClick(ctx) { console.log('onClick', ctx); },");
  }
  if (useOnClose.value) {
    lines.push("onClose(ctx) { console.log('onClose', ctx); },");
  }

  return lines;
}

function buildOptionsLines(
  content: { title: string; description: string },
  toastType: ToastType,
) {
  return [
    `type: ${formatValue(toastType)},`,
    `title: ${formatValue(content.title)},`,
    `description: ${formatValue(content.description)},`,
    ...buildSharedOptionLines(),
  ];
}

function indentLines(lines: string[], indent = "  ") {
  return lines.map((line) => `${indent}${line}`).join("\n");
}

// Mirrors pushLoading(): the same shared config feeds the loading, success,
// and error states; only the text differs.
function buildLoadingSnippet() {
  const loadingContent = getContentForType("loading");
  const successContent = getContentForType("success");
  const errorContent = getContentForType("error");
  const body = indentLines(buildSharedOptionLines());
  const settle = simulateFailure.value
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
  },
  success() {
    return {
      ...toastConfig,
      title: ${formatValue(successContent.title)},
      description: ${formatValue(successContent.description)},
    };
  },
  error(error) {
    return {
      ...toastConfig,
      title: ${formatValue(errorContent.title)},
      description:
        error instanceof Error && error.message
          ? error.message
          : ${formatValue(errorContent.description)},
    };
  },
});
`;
}

const codeSnippet = computed(function () {
  const targetType = type.value;

  if (targetType === "loading") {
    return buildLoadingSnippet();
  }

  const content = getContentForType(targetType);
  const body = indentLines(buildOptionsLines(content, targetType));

  return `import { toast } from 'vue-toastflow';

const toastConfig = {
${body}
};

toast.show(toastConfig);
`;
});

/* ----- lifecycle ----- */

onMounted(function () {
  try {
    hydrateFromQuery();
  } catch (error) {
    console.warn("[toastflow playground] Ignoring invalid share state", error);
  }
  if (hasWindow) {
    updateDesktopLayoutFlag();
    updateOnboardingSpotlight();
    startOnboarding();
    window.addEventListener("keydown", onKeydown);
    window.addEventListener("resize", updateDesktopLayoutFlag);
  }
  // Drop the "last toast" reference as soon as that toast is gone
  // (single dismiss, dismiss all, timeout, ...).
  unsubscribeFromStore = toast.subscribe(syncLastIdWithState);
});

onBeforeUnmount(function () {
  if (hasWindow) {
    window.removeEventListener("keydown", onKeydown);
    window.removeEventListener("resize", updateDesktopLayoutFlag);
    window.removeEventListener("resize", updateOnboardingSpotlight);
    window.removeEventListener("scroll", updateOnboardingSpotlight, true);
  }

  unsubscribeFromStore?.();

  if (lastIdSweepTimer) {
    clearTimeout(lastIdSweepTimer);
  }
  if (openLogSweepTimer) {
    clearTimeout(openLogSweepTimer);
  }
  if (resetArmTimer) {
    clearTimeout(resetArmTimer);
  }
});

/* ----- watchers ----- */

watch(queue, function (enabled) {
  if (!enabled && queuePaused.value) {
    resumeQueueProcessing();
  }
});

watch(
  [isOnboardingOpen, onboardingStepIndex, isDesktopLayout],
  function ([open]) {
    if (!open) {
      onboardingSpotlightRect.value = null;
      return;
    }

    nextTick(function () {
      scrollActiveOnboardingTargetIntoView();
      updateOnboardingSpotlight();
    });
  },
);

watch(isOnboardingOpen, function (open) {
  if (!hasWindow) {
    return;
  }

  if (open) {
    updateOnboardingSpotlight();
    window.addEventListener("resize", updateOnboardingSpotlight);
    window.addEventListener("scroll", updateOnboardingSpotlight, true);
    return;
  }

  window.removeEventListener("resize", updateOnboardingSpotlight);
  window.removeEventListener("scroll", updateOnboardingSpotlight, true);
  onboardingSpotlightRect.value = null;
});
</script>

<template>
  <div
    class="ui-panel w-full max-w-5xl rounded-3xl p-8 shadow-2xl shadow-slate-300/40 backdrop-blur-md grid gap-8 transition-colors duration-300 lg:max-h-180 lg:overflow-auto lg:pb-0 dark:shadow-none"
  >
    <div class="flex flex-col gap-3">
      <div class="flex flex-wrap items-center justify-between gap-3">
        <div class="space-y-1">
          <p class="ml-2 text-xs text-slate-600 dark:text-slate-300 md:inline">
            Configure options and push toasts to see them in action.
          </p>
        </div>

        <div
          class="hidden lg:flex flex-wrap items-center gap-2 text-[0.8rem] text-slate-600 dark:text-slate-300"
        >
          <div
            v-for="shortcut in shortcutKeys"
            :key="shortcut.key"
            class="flex items-center gap-2"
          >
            <span :class="keycapClass">{{ shortcut.key }}</span>
            <span class="text-[0.75rem] text-slate-600 dark:text-slate-300">{{
              shortcut.label
            }}</span>
          </div>
        </div>
      </div>

      <div class="flex flex-wrap items-center justify-between gap-2">
        <div
          class="flex max-w-full min-w-0 items-center gap-2 rounded-full border border-slate-200 bg-white px-3 py-1 text-[0.8rem] text-slate-600 dark:border-slate-700 dark:bg-slate-800/80 dark:text-slate-200"
        >
          <span
            class="shrink-0 whitespace-nowrap text-[0.65rem] uppercase tracking-[0.12em] text-slate-400 dark:text-slate-500"
            >Last toast ID</span
          >
          <span
            class="block min-w-0 max-w-[7.5rem] truncate rounded-md px-1 font-mono text-xs text-slate-800 dark:text-slate-100 sm:max-w-[14rem]"
            :class="{ 'last-toast-value-highlight': lastIdSweepActive }"
            :title="lastId ? String(lastId) : undefined"
          >
            {{ lastId ?? "-" }}
          </span>
          <span
            v-if="updateLastHint"
            class="shrink-0 whitespace-nowrap text-[0.7rem] text-amber-600 dark:text-amber-400"
            role="status"
          >
            {{ updateLastHint }}
          </span>
        </div>

        <div class="flex flex-wrap items-center gap-2">
          <Button
            variant="outline"
            class="text-[0.75rem]"
            tooltip="Copy share link"
            @click="copyShareLink"
          >
            <UIcon name="i-tabler-share-2" class="h-4 w-4" />
            {{ copyShareLabel }}
          </Button>
          <Button
            v-if="hasGiscusConfig"
            variant="outline"
            id="feedback-trigger-button"
            class="text-[0.75rem]"
            :class="feedbackButtonTourClass"
            tooltip="Open feedback"
            @click="isFeedbackModalOpen = true"
          >
            <UIcon name="i-tabler-message-circle" class="h-4 w-4" />
            Feedback
          </Button>
        </div>
      </div>
    </div>

    <div
      ref="cardsRegionRef"
      class="grid gap-5 text-xs lg:grid-cols-4 md:text-sm"
      :class="cardsTourClass"
    >
      <PositionCard
        v-model:position="position"
        v-model:alignment="alignment"
        v-model:progressAlignment="progressAlignment"
        v-model:type="type"
        v-model:theme="theme"
        v-model:accentColor="accentColor"
        v-model:bg="bg"
        v-model:simulateFailure="simulateFailure"
      />

      <BehaviorCard
        v-model:preventDuplicates="preventDuplicates"
        v-model:progressBar="progressBar"
        v-model:pauseOnHover="pauseOnHover"
        v-model:closeButton="closeButton"
        v-model:showIcon="showIcon"
        v-model:closeOnClick="closeOnClick"
        v-model:swipeToDismiss="swipeToDismiss"
        v-model:swipeDirection="swipeDirection"
        v-model:supportHtml="supportHtml"
        v-model:showCreatedAt="showCreatedAt"
        v-model:enableButtons="enableButtons"
        v-model:buttonsAlignment="buttonsAlignment"
        v-model:buttonsLayout="buttonsLayout"
        v-model:buttonsGap="buttonsGap"
        v-model:buttonsContentGap="buttonsContentGap"
        v-model:order="order"
        v-model:pauseStrategy="pauseStrategy"
        v-model:overflowScroll="overflowScroll"
        v-model:queue="queue"
        :playground-buttons="playgroundButtons"
        @add-button="addPlaygroundButton"
        @remove-button="removePlaygroundButton"
        @update-button="updatePlaygroundButton"
      />

      <TimingLayoutCard
        v-model:duration="duration"
        v-model:maxVisible="maxVisible"
        v-model:offset="offset"
        v-model:gap="gap"
        v-model:width="width"
        v-model:zIndex="zIndex"
      />

      <ContentCard
        v-model:useOnMount="useOnMount"
        v-model:useOnUnmount="useOnUnmount"
        v-model:useOnClick="useOnClick"
        v-model:useOnClose="useOnClose"
        v-model:title="title"
        v-model:description="description"
        v-model:fallbackTitle="fallbackTitle"
        v-model:fallbackDescription="fallbackDescription"
        :open-log-button-class="openLogButtonTourClass"
        @open-log="isLogModalOpen = true"
      />
    </div>

    <section
      class="ui-panel-muted rounded-[1.5rem] p-6 grid gap-4 border border-[var(--tf-ui-panel-border)]"
    >
      <div class="flex flex-wrap items-center justify-between gap-3 mb-2">
        <div
          class="flex items-center gap-2 text-sm font-semibold text-slate-800 dark:text-slate-100"
        >
          <UIcon
            name="i-tabler-terminal"
            class="h-[1.15rem] w-[1.15rem] opacity-75"
          />
          Live code
          <span class="text-xs font-normal text-slate-500 opacity-80"
            >(mirrors current config)</span
          >
        </div>
        <Button
          variant="outline"
          class="text-[0.75rem]"
          tooltip="Copy code"
          @click="copyCodeSnippet"
        >
          <UIcon name="i-tabler-copy" class="h-4 w-4" />
          {{ copyCodeLabel }}
        </Button>
      </div>
      <ClientOnly>
        <highlightjs
          class="code-block"
          language="typescript"
          :autodetect="false"
          :code="codeSnippet.trim()"
        />
      </ClientOnly>
    </section>

    <div
      ref="actionsDesktopRef"
      class="hidden lg:block sticky bottom-0 bg-white/90 dark:bg-slate-900/85"
      :class="actionsTourClass"
    >
      <ActionsFooter
        :queue-enabled="queue"
        :queue-paused="queuePaused"
        @push="push()"
        @push-burst="pushBurst"
        @update-last="updateLast"
        @pause-queue="pauseQueueProcessing"
        @resume-queue="resumeQueueProcessing"
        @dismiss-all="toast.dismissAll"
        @reset="resetToDefaults"
      />
    </div>
  </div>

  <Teleport to="body">
    <div
      ref="actionsMobileRef"
      class="lg:hidden fixed inset-x-0 bottom-0 z-50 w-full bg-white/75 shadow-[0_-8px_32px_rgba(0,0,0,0.06)] backdrop-blur-2xl dark:bg-slate-900/70 border-t border-slate-200/50 dark:border-white/5"
      :class="actionsTourClass"
    >
      <ActionsFooter
        :queue-enabled="queue"
        :queue-paused="queuePaused"
        @push="push()"
        @push-burst="pushBurst"
        @update-last="updateLast"
        @pause-queue="pauseQueueProcessing"
        @resume-queue="resumeQueueProcessing"
        @dismiss-all="toast.dismissAll"
        @reset="resetToDefaults"
      />
    </div>
  </Teleport>

  <Teleport to="body">
    <div
      v-if="isOnboardingOpen && activeOnboardingStep"
      class="fixed inset-0 z-85"
    >
      <div class="absolute inset-0 pointer-events-none">
        <div
          v-if="!onboardingSpotlightRect"
          class="onboarding-overlay-fallback"
        />
        <div
          class="onboarding-spotlight-mask"
          :style="onboardingSpotlightMaskStyle"
        />
      </div>

      <section
        class="absolute inset-x-4 top-4 mx-auto w-full max-w-md rounded-3xl border border-white/40 bg-white/80 p-5 text-slate-800 shadow-[0_24px_48px_-12px_rgba(0,0,0,0.15)] backdrop-blur-2xl dark:border-white/10 dark:bg-slate-900/80 dark:text-slate-100 sm:inset-x-auto sm:right-6 ring-1 ring-black/5 dark:ring-white/5"
        role="dialog"
        aria-modal="true"
        aria-label="Playground onboarding"
      >
        <div class="grid gap-4">
          <div class="flex items-center justify-between gap-3">
            <p
              class="text-[0.68rem] font-semibold uppercase tracking-[0.14em] text-slate-500 dark:text-slate-400"
            >
              Onboarding
            </p>
            <span
              class="rounded-full border border-slate-200 px-2 py-0.5 text-[0.68rem] font-semibold text-slate-500 dark:border-slate-600 dark:text-slate-300"
            >
              {{ onboardingProgressLabel }}
            </span>
          </div>

          <Transition name="onboarding-step" mode="out-in">
            <div :key="activeOnboardingStep.id" class="space-y-1">
              <h3 class="text-base font-semibold">
                {{ activeOnboardingStep.title }}
              </h3>
              <p class="text-sm text-slate-600 dark:text-slate-300">
                {{ activeOnboardingStep.description }}
              </p>
            </div>
          </Transition>

          <div
            class="flex items-center gap-2"
            :class="isLastOnboardingStep ? 'justify-end' : 'justify-between'"
          >
            <Button
              v-if="!isLastOnboardingStep"
              variant="subtle"
              tooltip="Skip onboarding"
              @click="skipOnboarding"
            >
              Skip
            </Button>

            <div class="flex items-center gap-2">
              <Button
                v-if="!isFirstOnboardingStep"
                variant="outline"
                tooltip="Go to previous step"
                @click="goToPreviousOnboardingStep"
              >
                Back
              </Button>
              <Button
                variant="primary"
                tooltip="Go to next step"
                @click="goToNextOnboardingStep"
              >
                {{ isLastOnboardingStep ? "Finish" : "Next" }}
              </Button>
            </div>
          </div>
        </div>
      </section>
    </div>
  </Teleport>

  <Modal v-model="isLogModalOpen" title="Event log">
    <div class="grid gap-4">
      <div
        class="flex items-center justify-between text-xs text-slate-500 dark:text-slate-400"
      >
        <span v-if="eventLog.length"
          >Newest first - {{ eventLog.length }} events</span
        >
        <span v-else>No events yet</span>
        <Button
          v-if="eventLog.length"
          variant="danger"
          tooltip="Clear event log"
          @click="clearEventLog"
        >
          Clear
        </Button>
      </div>

      <div v-if="eventLog.length" class="max-h-90 space-y-3 overflow-auto">
        <div v-for="entry in eventLog" :key="entry.id" class="space-y-2">
          <div
            class="flex items-center justify-between text-[0.75rem] text-slate-500 dark:text-slate-400"
          >
            <span class="font-semibold text-slate-700 dark:text-slate-200">{{
              entry.label
            }}</span>
            <span class="text-xs text-slate-400 dark:text-slate-500">{{
              entry.timestamp
            }}</span>
          </div>
          <ClientOnly>
            <highlightjs
              class="code-block"
              language="json"
              :autodetect="false"
              :code="entry.detail"
            />
          </ClientOnly>
        </div>
      </div>
    </div>
  </Modal>

  <Modal v-if="hasGiscusConfig" v-model="isFeedbackModalOpen" title="Feedback">
    <div class="space-y-3 text-sm text-slate-600 dark:text-slate-300">
      <div
        class="rounded-xl border border-slate-200 bg-slate-50 p-2 dark:border-slate-700 dark:bg-slate-800/65"
      >
        <Giscus
          :repo="giscusConfig.repo as `${string}/${string}`"
          :repo-id="giscusConfig.repoId"
          :category="giscusConfig.category"
          :category-id="giscusConfig.categoryId"
          :mapping="giscusConfig.mapping"
          :theme="giscusTheme"
          :strict="giscusConfig.strict"
          input-position="top"
          lang="en"
          loading="lazy"
          class="min-h-80"
        />
      </div>
    </div>
  </Modal>
</template>

<style scoped>
.onboarding-overlay-fallback {
  position: absolute;
  inset: 0;
  background: rgb(15 23 42 / 0.58);
  backdrop-filter: blur(1px);
}

.onboarding-spotlight-mask {
  position: absolute;
  pointer-events: none;
  background: transparent;
  will-change: left, top, width, height, border-radius;
  transition:
    left 280ms cubic-bezier(0.22, 1, 0.36, 1),
    top 280ms cubic-bezier(0.22, 1, 0.36, 1),
    width 280ms cubic-bezier(0.22, 1, 0.36, 1),
    height 280ms cubic-bezier(0.22, 1, 0.36, 1),
    border-radius 280ms cubic-bezier(0.22, 1, 0.36, 1),
    box-shadow 280ms cubic-bezier(0.22, 1, 0.36, 1);
}
</style>
