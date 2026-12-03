/**
 * Unique identifier assigned to each toast instance.
 */
export type ToastId = string;

/**
 * Supported viewport anchors where toasts can stack.
 */
export type ToastPosition =
  | "top-left"
  | "top-center"
  | "top-right"
  | "bottom-left"
  | "bottom-center"
  | "bottom-right";
/**
 * Supported toast data alignments.
 */
export type ToastAlignment = "left" | "right";
/**
 * Supported toast progress alignments.
 */
export type ToastProgressAlignment = "left-to-right" | "right-to-left";
/**
 * Order to display and evict toasts in a stack.
 */
export type ToastOrder = "newest" | "oldest";
/**
 * Determines how the timer behaves after an interaction pause.
 */
export type PauseStrategy = "resume" | "reset";

/**
 * Direction a toast can be swiped away in.
 */
export type ToastSwipeDirection = "left" | "right" | "up" | "down";
/**
 * Semantic type that controls the toast's appearance.
 */
/**
 * A custom toast icon: a string renders as HTML (an emoji, text or an inline
 * `<svg>`, through `sanitizer` when configured); renderers may also accept
 * their own components (vue-toastflow: a Vue component, passed through markRaw).
 */
export type ToastIcon = string | object;

/**
 * A CSS length: a number means pixels (`16` → `"16px"`), a string is used
 * as is (`"1rem"`, `"calc(…)"`).
 */
export type ToastLength = string | number;

export type ToastType =
  "loading" | "default" | "success" | "error" | "info" | "warning" | "custom";
/**
 * Internal lifecycle markers used for animations and cleanup.
 */
export type ToastPhase = "enter" | "leaving" | "clear-all";
/**
 * Event kinds emitted to event subscribers.
 */
export type ToastEventKind = "duplicate" | "timer-reset" | "update";

/**
 * Payload emitted whenever the store dispatches a toast event.
 */
export interface ToastEvent {
  /** Id of the toast the event is about. */
  id: ToastId;
  /** What happened: `duplicate`, `timer-reset` or `update`. */
  kind: ToastEventKind;
}

/**
 * Async work passed to the loading helper.
 */
export type ToastLoadingInput<T> = Promise<T> | (() => Promise<T>);

/**
 * Text and rendering options for the loading helper phases.
 */
export interface ToastLoadingConfig<T> {
  /** Content shown while the work runs. */
  loading: ToastContentInput;
  /** Content once it resolves; a function receives the result. */
  success: ToastLoadingRender<T>;
  /** Content once it rejects; a function receives the error. */
  error: ToastLoadingRender<unknown>;
}

/**
 * CSS class names used to animate toasts.
 */
export interface ToastAnimation {
  /** Prefix of the enter, leave and move transition classes. (Default: "Toastflow__animation") */
  name: string;
  /** Class added when a duplicate bumps a visible toast. (Default: "Toastflow__animation-bump") */
  bump: string;
  /** Class added to every toast during `dismissAll()`. (Default: "Toastflow__animation-clearAll") */
  clearAll: string;
  /** Class added when a toast is updated in place. (Default: "Toastflow__animation-update") */
  update: string;
}

/**
 * Minimal context shared with lifecycle and click callbacks.
 */
export interface ToastContext {
  /** Toast id. */
  id: ToastId;
  /** Stack the toast is in. */
  position: ToastPosition;
  /** Toast type. */
  type: ToastType;
  /** Title text. */
  title: string;
  /** Description text. */
  description: string;
  /** Creation time in ms since the epoch. */
  createdAt: number;
  /** Target container, when the toast has one. */
  containerId?: string;
}

/**
 * Supported alignments for in-toast button groups.
 */
export type ToastButtonsAlignment =
  | "top-left"
  | "top-right"
  | "center-left"
  | "center-right"
  | "bottom-left"
  | "bottom-right";

/**
 * Layout direction for action buttons.
 */
export type ToastButtonsLayout = "row" | "column";

/**
 * Single action button rendered inside a toast.
 * Use `label` for plain text or a renderer component (vue-toastflow: a Vue
 * component, passed through markRaw), or `html` for markup.
 */
export type ToastButton = ToastButtonText | ToastButtonHtml;

interface ToastButtonBase {
  /** Stable key for renderers. */
  id?: string;
  /**
   * Accessible label; set it when the button has no text (icon or HTML
   * content).
   */
  ariaLabel?: string;
  /** Extra CSS class. */
  className?: string;
  /**
   * Dismiss the toast before `onClick` runs. (Default: false)
   */
  dismissOnClick?: boolean;
  /**
   * Dismiss the toast after `onClick` runs. Ignored when `dismissOnClick` is
   * also set; the toast is dismissed once. (Default: false)
   */
  dismissAfterClick?: boolean;
  /** Click handler. */
  onClick?(ctx: ToastContext, event: MouseEvent): void;
}

export interface ToastButtonText extends ToastButtonBase {
  /**
   * Plain text, or a renderer component (vue-toastflow: a Vue component, e.g.
   * `markRaw(StarIcon)`; set `ariaLabel` when it has no text). The toast
   * `icon` takes the [same kinds of
   * values](https://www.toastflow.top/docs/api/configuration#icons-and-button-content).
   */
  label: string | object;
  /** Not allowed together with `label`. */
  html?: never;
}

export interface ToastButtonHtml extends ToastButtonBase {
  /**
   * Button content as HTML, always rendered as HTML (`supportHtml` only
   * applies to title and description). Passed through `sanitizer` when one is
   * set.
   */
  html: string;
  /** Not allowed together with `html`. */
  label?: never;
}

/**
 * Button group configuration for a toast.
 */
export interface ToastButtonsConfig {
  /**
   * Placement of the button group around the toast content. (Default: "bottom-right")
   */
  alignment?: ToastButtonsAlignment;
  /**
   * Button stack direction. (Default: "row")
   */
  layout?: ToastButtonsLayout;
  /**
   * Buttons to render in the group. (Default: [])
   */
  buttons?: ToastButton[];
  /**
   * Gap between individual buttons. (Default: "calc(var(--tf-toast-gap) / 2)")
   */
  gap?: ToastLength;
  /**
   * Spacing between the button group and the toast content. (Default: "calc(var(--tf-toast-gap) / 2)")
   */
  contentGap?: ToastLength;
}

/**
 * Global configuration that shapes how toasts look and behave.
 */
export interface ToastConfig {
  /** Distance from the viewport edge. (Default: "16px") */
  offset: ToastLength;
  /** Gap between toasts in the same stack. (Default: "8px") */
  gap: ToastLength;
  /** z-index of the toast container. (Default: 9999) */
  zIndex: number;
  /** Toast width. (Default: "350px") */
  width: ToastLength;
  /** Scroll the stack when it grows taller than the viewport. (Default: false) */
  overflowScroll: boolean;
  /**
   * Render the toast only in the `<ToastContainer>` with this `id`; toasts
   * without one render only in containers without an `id`
   * ([details](https://www.toastflow.top/docs/vue/multiple-containers)).
   * (Default: undefined)
   */
  containerId?: string;

  /**
   * Auto-dismiss delay in ms; `Infinity` or `0` keeps the toast until it is
   * dismissed. (Default: 5000)
   */
  duration: number;
  /**
   * Visible toasts per position; extra ones are evicted (or queued with
   * `queue`). `<= 0` means no cap; fractions are floored and non-finite values
   * fall back to the default. (Default: 5)
   */
  maxVisible: number;
  /** Queue overflowing toasts instead of evicting them. (Default: false) */
  queue: boolean;
  /** Viewport anchor for the stack. (Default: "top-right") */
  position: ToastPosition;
  /** Text direction inside the toast body. (Default: "left") */
  alignment: ToastAlignment;
  /** Direction the progress bar shrinks in. (Default: "right-to-left") */
  progressAlignment: ToastProgressAlignment;

  /**
   * Skip a toast identical to a visible one (same container, position, type,
   * title and description). (Default: false)
   */
  preventDuplicates: boolean;
  /**
   * Where new toasts go in the stack, and which end is evicted first.
   * (Default: "newest")
   */
  order: ToastOrder;

  /** Show a progress bar for finite durations. (Default: true) */
  progressBar: boolean;
  /** Pause the timer on hover or touch. (Default: true) */
  pauseOnHover: boolean;
  /**
   * `"resume"` continues the remaining time, `"reset"` restarts the full
   * duration. (Default: "resume")
   */
  pauseStrategy: PauseStrategy;

  /**
   * CSS animation class overrides for various toast transitions.
   * (Default: { name: "Toastflow__animation", bump: "Toastflow__animation-bump", clearAll: "Toastflow__animation-clearAll", update: "Toastflow__animation-update" })
   */
  animation: Partial<ToastAnimation>;

  /** Show the floating close button. (Default: true) */
  closeButton: boolean;
  /** Show the type icon. (Default: true) */
  showIcon: boolean;
  /**
   * Replaces the type icon, including the loading spinner. A string renders as
   * HTML (an emoji, text or an inline `<svg>`) through `sanitizer` when one is
   * set, so pass trusted markup. Renderers may accept a component
   * (vue-toastflow: `markRaw(GiftIcon)`). `showIcon: false` still hides it.
   * (Default: the icon of the toast type)
   */
  icon?: ToastIcon;
  /** Dismiss the toast when its body is clicked. (Default: false) */
  closeOnClick: boolean;
  /** Dismiss the toast with a swipe or drag. (Default: false) */
  swipeToDismiss: boolean;
  /**
   * Direction(s) a toast can be swiped away in, e.g. `"up"` or `["left",
   * "right"]`. Unknown values are ignored. (Default: "right")
   */
  swipeDirection: ToastSwipeDirection | ToastSwipeDirection[];

  /**
   * Optional action buttons rendered inside a toast.
   */
  buttons?: ToastButtonsConfig;

  /**
   * CSS variable overrides (`bg`, `color`, `accentColor`, …), global or per
   * toast; per-toast values merge over global ones
   * ([details](https://www.toastflow.top/docs/global/styling)).
   */
  css?: ToastCSSOverrides;

  /**
   * Allow HTML in title and description; use trusted content only. (Default:
   * false)
   */
  supportHtml: boolean;
  /**
   * Sanitizes HTML (`supportHtml`, button `html`, string `icon`) before it
   * renders, e.g. with DOMPurify
   * ([details](https://www.toastflow.top/docs/global/styling#sanitizer-hook)).
   */
  sanitizer?: (html: string) => string;

  /** Show a timestamp badge on the toast. (Default: false) */
  showCreatedAt: boolean;
  /**
   * Formats the timestamp
   * ([details](https://www.toastflow.top/docs/api/configuration#timestamps)).
   * (Default: locale time formatter with ISO fallback)
   */
  createdAtFormatter: (createdAt: number) => string;

  /**
   * Called once, when the toast first becomes visible. A queued toast mounts
   * when it leaves the queue; a toast moved back into a queue by `update()`
   * does not mount again.
   */
  onMount?(ctx: ToastContext): void;

  /**
   * Called once after a mounted toast is removed from state, including one
   * dismissed while parked in a queue. Never called for a toast that was never
   * visible.
   */
  onUnmount?(ctx: ToastContext): void;

  /** Called when the toast body is clicked. */
  onClick?(ctx: ToastContext, event: MouseEvent): void;

  /** Called right before the toast starts leaving. */
  onClose?(ctx: ToastContext): void;
}

/**
 * Per-toast CSS variable overrides applied as inline styles.
 *
 * Use `accentColor` as a shorthand to set text, title, description, and
 * progress bar colors in one go. Individual properties always win over
 * the shorthand.
 */
export interface ToastCSSOverrides {
  // -- Convenience shorthands --

  /**
   * Sets `color`, `titleColor`, `descriptionColor`, and `progressBarBg` at once.
   * Individual properties listed below override the shorthand.
   */
  accentColor?: string;
  /**
   * Overrides the icon SVG color. `--tf-toast-icon-color`
   */
  iconColor?: string;

  // -- Base --

  /** `--tf-toast-bg` */
  bg?: string;
  /**
   * Layered over `bg`, e.g. a `linear-gradient(...)`. `bg` stays the solid
   * color the close button, action buttons and timestamp default to.
   * `--tf-toast-bg-image`
   */
  bgImage?: string;
  /**
   * `--tf-toast-color` — also cascades to `titleColor` and `descriptionColor`
   * when those are not explicitly set, because accent classes pin them to
   * type-specific values that would otherwise ignore a plain `color` override.
   */
  color?: string;
  /** `--tf-toast-border-color` */
  borderColor?: string;
  /** `--tf-toast-border-radius` */
  borderRadius?: ToastLength;
  /** `--tf-toast-border-width` */
  borderWidth?: ToastLength;
  /** `--tf-toast-padding` */
  padding?: ToastLength;
  /** `--tf-toast-font-family` */
  fontFamily?: string;
  /** `--tf-toast-gap` */
  gap?: ToastLength;

  // -- Title --

  /** `--tf-toast-title-color` */
  titleColor?: string;
  /** `--tf-toast-title-font-size` */
  titleFontSize?: ToastLength;
  /** `--tf-toast-title-font-weight` */
  titleFontWeight?: string | number;
  /** `--tf-toast-title-line-height` */
  titleLineHeight?: string | number;

  // -- Description --

  /** `--tf-toast-description-color` */
  descriptionColor?: string;
  /** `--tf-toast-description-font-size` */
  descriptionFontSize?: ToastLength;
  /** `--tf-toast-description-line-height` */
  descriptionLineHeight?: string | number;

  // -- Icon --

  /** `--tf-toast-icon-size` */
  iconSize?: ToastLength;

  // -- Progress --

  /** `--tf-toast-progress-bar-bg` */
  progressBarBg?: string;
  /** `--tf-toast-progress-bg` */
  progressBg?: string;
  /** `--tf-toast-progress-height` */
  progressHeight?: ToastLength;

  // -- Close button --

  /** `--tf-toast-close-bg` */
  closeBg?: string;
  /** `--tf-toast-close-color` */
  closeColor?: string;
  /** `--tf-toast-close-border-color` */
  closeBorderColor?: string;
  /** `--tf-toast-close-size` */
  closeSize?: ToastLength;
  /** `--tf-toast-close-icon-size` */
  closeIconSize?: ToastLength;

  // -- Action buttons --

  /** `--tf-toast-button-bg` */
  buttonBg?: string;
  /** `--tf-toast-button-color` */
  buttonColor?: string;
  /** `--tf-toast-button-border-color` */
  buttonBorderColor?: string;

  // -- Created-at badge --

  /** `--tf-toast-created-at-color` */
  createdAtColor?: string;
  /** `--tf-toast-created-at-bg` */
  createdAtBg?: string;
  /** `--tf-toast-created-at-border-color` */
  createdAtBorderColor?: string;
}

/**
 * Fully resolved options applied to a toast instance.
 */
export interface ToastOptions extends ToastConfig {
  /** Toast type; picks the icon and colors. (Default: "default") */
  type: ToastType;
  /** Title text. `title` or `description` must be non-empty. */
  title: string;
  /** Description text. */
  description: string;
  /**
   * Accent class for the renderer: `"brand"` → `tf-toast-accent--brand`
   * ([details](https://www.toastflow.top/docs/global/styling#the-three-levels)).
   */
  theme?: string;
  /**
   * Manual progress from `0` to `1`. While it is a number the toast has no
   * auto-dismiss timer, the progress bar shows this value, and reaching `1`
   * dismisses the toast. `null` switches back to the `duration` timer
   * ([details](https://www.toastflow.top/docs/vue/timers-and-progress#manual-progress)).
   */
  progress?: number | null;
}

/**
 * Minimal text payload required to render a toast.
 */
export type ToastTextInput =
  | { title: string; description?: string }
  | { title?: string; description: string };

/**
 * Text payload with optional configuration overrides.
 */
export type ToastContentInput = ToastTextInput &
  Partial<Omit<ToastOptions, "type" | "title" | "description">>;

/**
 * Options accepted when calling the show helper with text provided separately.
 */
export type ToastShowOptions = Partial<
  Omit<ToastOptions, "title" | "description">
> &
  Partial<ToastTextInput> & { type?: ToastType };

/**
 * Payload required to create a toast.
 */
export type ToastShowInput = { type: ToastType } & ToastContentInput;

/**
 * Allowed fields when updating an existing toast.
 * Title and description are optional — omitted fields keep their current values.
 */
export type ToastUpdateInput = Partial<ToastOptions>;

/**
 * Render instructions for the loading helper's success/error states.
 */
export type ToastLoadingRender<T> =
  ToastContentInput | ((value: T) => ToastContentInput);

/**
 * Promise returned from the loading helper that also exposes the toast id.
 */
export type ToastLoadingResult<T> = Promise<T> & { toastId: ToastId };

/**
 * Concrete toast stored in state, including timing metadata.
 */
export interface ToastInstance extends ToastOptions {
  /** Unique toast id. */
  id: ToastId;
  /** Creation time in ms since the epoch. */
  createdAt: number;
  /** Lifecycle marker: `enter`, `leaving` or `clear-all`. */
  phase: ToastPhase;
}

/**
 * Standalone shape matching ToastContext but with optional id/type/createdAt and the remaining ToastInstance fields available.
 */
export type ToastStandaloneInstance = {
  id?: ToastId;
  type?: ToastType;
  createdAt?: number;
} & ToastTextInput &
  Partial<
    Omit<ToastInstance, "id" | "title" | "description" | "type" | "createdAt">
  >;

/**
 * Shape of the store's current state.
 */
export interface ToastState {
  /** Visible toasts, including ones that are entering or leaving. */
  toasts: ToastInstance[];
  /** Queued toasts waiting for a free slot (`queue: true`). */
  queue: ToastInstance[];
}

/**
 * Where a caught error came from. Errors thrown by user code inside these
 * hooks never interrupt the store; they are handed to `onError` instead.
 */
export type ToastErrorSource =
  | "onMount"
  | "onClose"
  | "onUnmount"
  | "subscribe"
  | "subscribeEvents"
  | "loading"
  | "sanitizer"
  | "createdAtFormatter";

/**
 * Receives errors caught from user callbacks.
 */
export type ToastErrorHandler = (
  error: unknown,
  info: { source: ToastErrorSource },
) => void;

/**
 * Store-level options (not per toast).
 */
export interface ToastStoreOptions {
  /**
   * Handle errors thrown by lifecycle hooks, listeners and loading resolvers.
   * Route them to your error tracker, or pass a no-op to silence them.
   * (Default: logs with `console.error`)
   */
  onError?: ToastErrorHandler;
}

/**
 * Public API for interacting with the toast store.
 */
export interface ToastStore {
  /** Current state snapshot. */
  getState(): ToastState;

  /**
   * Listen to state changes; emits the current state right away. Returns an
   * unsubscribe function.
   */
  subscribe(listener: (state: ToastState) => void): () => void;

  /**
   * Listen to one-off events (duplicates, timer resets, updates)
   * ([details](https://www.toastflow.top/docs/api/events)). Returns an
   * unsubscribe function.
   */
  subscribeEvents(listener: (event: ToastEvent) => void): () => void;

  /**
   * Create a toast and return its id. The first argument is a title string, a
   * `{ title, description }` object or a full payload; the optional second one
   * adds options.
   */
  show(options: ToastShowInput): ToastId;

  show(
    content: string | ToastTextInput | ToastShowInput,
    options?: ToastShowOptions,
  ): ToastId;

  /** Patch an existing toast in place. */
  update(id: ToastId, options: ToastUpdateInput): void;

  /** Dismiss one toast. */
  dismiss(id: ToastId): void;

  /**
   * Dismiss all visible and queued toasts; `{ containerId }` limits it to one
   * container (`undefined` = the default container).
   */
  dismissAll(filter?: { containerId?: string }): void;

  /** Pause the timer of one toast. */
  pause(id: ToastId): void;

  /** Resume the timer of one toast, following `pauseStrategy`. */
  resume(id: ToastId): void;

  /** Pause queue processing; queued toasts wait until it resumes. */
  pauseQueue(): void;

  /** Resume queue processing. */
  resumeQueue(): void;

  /** Resolved global config. */
  getConfig(): ToastConfig;

  /**
   * Bind async work to a loading toast that turns into success or error
   * ([details](https://www.toastflow.top/docs/api/actions#loading-helper)).
   * Returns the promise with a `toastId`.
   */
  loading<T>(
    input: ToastLoadingInput<T>,
    config: ToastLoadingConfig<T>,
  ): ToastLoadingResult<T>;

  /**
   * Cancel all timers, clear state and queue, and drop every listener. The
   * store must not be used afterwards
   * ([details](https://www.toastflow.top/docs/headless/core-store#teardown)).
   * Not on the Vue `toast` object.
   */
  destroy(): void;
}
