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
  id: ToastId;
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
  loading: ToastContentInput;
  success: ToastLoadingRender<T>;
  error: ToastLoadingRender<unknown>;
}

/**
 * CSS class names used to animate toasts.
 */
export interface ToastAnimation {
  name: string;
  bump: string;
  clearAll: string;
  update: string;
}

/**
 * Minimal context shared with lifecycle and click callbacks.
 */
export interface ToastContext {
  id: ToastId;
  position: ToastPosition;
  type: ToastType;
  title: string;
  description: string;
  createdAt: number;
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
  /**
   * Optional identifier you can use as a stable key in renderers.
   */
  id?: string;
  /**
   * Accessible label for icon-only buttons or custom HTML.
   */
  ariaLabel?: string;
  /**
   * Optional CSS class.
   */
  className?: string;
  /**
   * Dismiss the toast before `onClick` runs. (Default: false)
   */
  dismissOnClick?: boolean;
  /**
   * Dismiss the toast automatically after `onClick` runs. (Default: false)
   */
  dismissAfterClick?: boolean;
  /**
   * Called when the button is clicked.
   */
  onClick?(ctx: ToastContext, event: MouseEvent): void;
}

export interface ToastButtonText extends ToastButtonBase {
  /** Plain text, or a renderer component. */
  label: string | object;
  html?: never;
}

export interface ToastButtonHtml extends ToastButtonBase {
  html: string;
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
  /**
   * Distance from the viewport edge where toasts start. (Default: "16px")
   */
  offset: ToastLength;
  /**
   * Gap between toasts stacked at the same position. (Default: "8px")
   */
  gap: ToastLength;
  /**
   * z-index applied to the toast container. (Default: 9999)
   */
  zIndex: number;
  /**
   * Fixed width applied to each toast. (Default: "350px")
   */
  width: ToastLength;
  /**
   * Enable scrolling when a stack grows taller than the viewport. (Default: false)
   */
  overflowScroll: boolean;
  /**
   * Render this toast only inside the `<ToastContainer>` whose `id` prop matches.
   * Toasts without a containerId render only in containers without an `id`.
   * (Default: undefined)
   */
  containerId?: string;

  /**
   * Time in milliseconds before a toast auto-dismisses.
   * Use Infinity or 0 to keep it visible until manually dismissed.
   * (Default: 5000)
   */
  duration: number;
  /**
   * Maximum number of visible toasts per position; extra items are evicted. (Default: 5)
   */
  maxVisible: number;
  /**
   * When true, overflowed toasts are queued and shown when space frees up instead of evicting. (Default: false)
   */
  queue: boolean;
  /**
   * Default stack position used when none is provided. (Default: "top-right")
   */
  position: ToastPosition;
  /**
   * Alignment of data in the toast. (Default: "left")
   */
  alignment: ToastAlignment;
  /**
   * Alignment of toast progress. (Default: "right-to-left")
   */
  progressAlignment: ToastProgressAlignment;

  /**
   * When true, skip showing identical toasts that are still visible. (Default: false)
   */
  preventDuplicates: boolean;
  /**
   * Controls whether new toasts appear before or after older ones. (Default: "newest")
   */
  order: ToastOrder;

  /**
   * When enabled, render a progress bar for finite durations. (Default: true)
   */
  progressBar: boolean;
  /**
   * Pause the timer while the toast is hovered. (Default: true)
   */
  pauseOnHover: boolean;
  /**
   * Whether resuming should continue the remaining time or restart it. (Default: "resume")
   */
  pauseStrategy: PauseStrategy;

  /**
   * CSS animation class overrides for various toast transitions.
   * (Default: { name: "Toastflow__animation", bump: "Toastflow__animation-bump", clearAll: "Toastflow__animation-clearAll", update: "Toastflow__animation-update" })
   */
  animation: Partial<ToastAnimation>;

  /**
   * Show a close button inside each toast. (Default: true)
   */
  closeButton: boolean;
  /**
   * Show the icon inside each toast. (Default: true)
   */
  showIcon: boolean;
  /**
   * Replaces the type icon (including the loading spinner). A string renders
   * as HTML through `sanitizer` (an emoji, text or an inline `<svg>`); a
   * renderer component works too. `showIcon: false` still hides it.
   * (Default: the icon of the toast type)
   */
  icon?: ToastIcon;
  /**
   * Allow closing a toast by clicking anywhere on it. (Default: false)
   */
  closeOnClick: boolean;
  /**
   * Allow dismissing a toast by swiping/dragging it. (Default: false)
   */
  swipeToDismiss: boolean;
  /**
   * Direction(s) a toast can be swiped away in when `swipeToDismiss` is on,
   * e.g. `"up"` or `["left", "right"]`. (Default: "right")
   */
  swipeDirection: ToastSwipeDirection | ToastSwipeDirection[];

  /**
   * Optional action buttons rendered inside a toast.
   */
  buttons?: ToastButtonsConfig;

  /**
   * Per-toast CSS variable overrides applied as inline styles on the toast element.
   * Allows programmatic control over any visual token without writing CSS.
   */
  css?: ToastCSSOverrides;

  /**
   * When true, title/description may contain HTML. (Default: false)
   */
  supportHtml: boolean;
  /**
   * Sanitizes HTML before it is rendered via `supportHtml` or `button.html`
   * (e.g. wire up DOMPurify here). When omitted, HTML renders as-is — only
   * enable HTML for trusted content in that case. If the sanitizer throws,
   * the content is dropped instead of rendered raw.
   */
  sanitizer?: (html: string) => string;

  /**
   * Show the createdAt timestamp in the rendered toast. (Default: false)
   */
  showCreatedAt: boolean;
  /**
   * Format the createdAt timestamp when displayed.
   * (Default: locale time formatter with ISO fallback)
   */
  createdAtFormatter: (createdAt: number) => string;

  /**
   * Called after the toast is added to state.
   */
  onMount?(ctx: ToastContext): void;

  /**
   * Called after the toast is removed from state.
   */
  onUnmount?(ctx: ToastContext): void;

  /**
   * Called when the toast is clicked.
   */
  onClick?(ctx: ToastContext, event: MouseEvent): void;

  /**
   * Called right before a toast starts leaving.
   */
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
  type: ToastType;
  title: string;
  description: string;
  /**
   * Custom accent theme applied by the renderer (e.g. "my-theme" -> "tf-toast-accent--my-theme").
   */
  theme?: string;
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
  id: ToastId;
  createdAt: number;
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
  toasts: ToastInstance[];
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
  /**
   * Return the current toast state snapshot.
   */
  getState(): ToastState;

  /**
   * Subscribe to state changes; immediately emits the current state.
   */
  subscribe(listener: (state: ToastState) => void): () => void;

  /**
   * Subscribe to one-off toast events such as duplicates or timer resets.
   */
  subscribeEvents(listener: (event: ToastEvent) => void): () => void;

  /**
   * Create and show a toast; returns its id.
   */
  show(options: ToastShowInput): ToastId;

  show(
    content: string | ToastTextInput | ToastShowInput,
    options?: ToastShowOptions,
  ): ToastId;

  /**
   * Update an existing toast by id.
   */
  update(id: ToastId, options: ToastUpdateInput): void;

  /**
   * Dismiss a single toast by id.
   */
  dismiss(id: ToastId): void;

  /**
   * Dismiss all toasts at once, or only those targeting a specific container.
   * - `dismissAll()` — dismiss everything.
   * - `dismissAll({ containerId: "x" })` — dismiss only toasts targeting container "x".
   * - `dismissAll({ containerId: undefined })` — dismiss only default-container toasts.
   */
  dismissAll(filter?: { containerId?: string }): void;

  /**
   * Pause the auto-dismiss timer for a toast.
   */
  pause(id: ToastId): void;

  /**
   * Resume the auto-dismiss timer using the configured strategy.
   */
  resume(id: ToastId): void;

  /**
   * Pause queue processing so queued toasts remain pending until resumed.
   */
  pauseQueue(): void;

  /**
   * Resume queue processing so queued toasts can appear again.
   */
  resumeQueue(): void;

  /**
   * Return the resolved global configuration.
   */
  getConfig(): ToastConfig;

  /**
   * Wrap an async task with a loading toast that updates on completion.
   */
  loading<T>(
    input: ToastLoadingInput<T>,
    config: ToastLoadingConfig<T>,
  ): ToastLoadingResult<T>;

  /**
   * Cancel all pending timers, clear state, and drop all listeners.
   * The store must not be used after calling this.
   */
  destroy(): void;
}
