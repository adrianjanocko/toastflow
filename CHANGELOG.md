# Changelog

All notable changes to the Toastflow packages are documented here. Versions are
listed per package; dates are release dates.

## 1.4.0-beta.2 — beta: toastflow-core 1.4.0-beta.2 · vue-toastflow 1.4.0-beta.2 · nuxt-toastflow 1.1.1-beta.2

### toastflow-core

- New per-toast `progress` option (`0`–`1`) for work you can measure: while it is a number the toast has no timer, the progress bar shows that value, and reaching `1` dismisses the toast. `progress: null` switches back to the `duration` timer, for example to finish with a result message. Update it with `update(id, { progress })`.
- New `icon` option (global or per toast): replaces the type icon, including the loading spinner. A string renders as HTML (an emoji, text or an inline SVG, through `sanitizer`); renderers may accept components. New `ToastIcon` type.
- A button `label` may be a renderer component as well as text.
- Lengths accept numbers as pixels: `offset`, `gap`, `width`, button `gap` / `contentGap` and the size keys of `css` (`width: 360` → `"360px"`). The store normalizes them, so `getConfig()` and toast instances keep CSS strings. New `ToastLength` type and `toCssLength` helper.
- New `css.bgImage` key (`--tf-toast-bg-image`) for gradients layered over `bg`.

### vue-toastflow

- Renders manual `progress` as a bar that follows the value with a short transition (`--tf-toast-progress-transition`, none with reduced motion). The headless slot gets it as `ui.progress.value`.
- Renders `icon` (string as sanitized markup, or a Vue component) and component button labels; components are kept raw.
- Toasts with different `width` in one stack: the stack is as wide as its widest toast (it used the newest toast's width and squeezed wider ones), and narrower toasts align to the stack's side.
- A large `borderRadius` moves the floating close button in along the curve, so it stays on the card (radii up to 12px are unchanged).
- A leaving toast keeps its own width and screen position instead of jumping to the stack width for a frame.

### nuxt-toastflow

- Uses vue-toastflow 1.4.0-beta.2 (manual progress, icons, numeric lengths).

### Docs & site

- Manual progress docs with runnable examples, an "Upload" scenario in the playground, and Describe understands counted work ("uploading 5 files").
- Comparisons page with a feature matrix, a vue-toastification migration guide, and SEO titles for every docs page.
- Docs og:images in the site style (logo, white card, logo bars) instead of the Docus default.
- New home page studio: options collapsed into sections with one-line summaries (a shared link opens the sections it changed), a composer with looks, a live preview that moves to the chosen position and opens inline editors for its card, icon, title, text and close button, tinted type buttons that show a toast on click, and a Vue/Nuxt code panel with events. Six ready-made looks copy as plain `css` objects.
- One design system for the home page and the docs: Schibsted Grotesk + JetBrains Mono, logo palette, Tabler icons everywhere, own components built on Reka UI.
- The docs header, search and AI assistant are shared with the home page.
- Toast styles are server-rendered (no unstyled flash before hydration); code highlighting is server-rendered too.
- API reference fields (names, types, descriptions, defaults) come from the JSDoc in the type sources; `pnpm --filter toastflow-site api` regenerates them and CI fails when they are stale, when a documented default differs from the store, or when the playground misses a `css` key.

## 1.4.0-beta.1 — beta: toastflow-core 1.4.0-beta.1 · vue-toastflow 1.4.0-beta.1 · nuxt-toastflow 1.1.1-beta.1

### toastflow-core

- Throwing lifecycle hooks (`onMount`, `onClose`, `onUnmount`) and `subscribe`/`subscribeEvents` listeners no longer abort store operations; the error is logged and the operation completes.
- `onMount` runs exactly once per toast and `onUnmount` exactly once for every mounted toast — including a toast moved into a full queued scope by `update()` (previously mounted twice) and one dismissed while parked in a queue (previously never unmounted).
- `loading()` no longer leaves a toast spinning forever: a failing `success` resolver falls back to the error state, and if that fails too the toast is dismissed.
- Durations above the `setTimeout` limit (~24.8 days) are capped instead of overflowing into an immediate dismiss.
- `maxVisible` is normalized: non-finite → default, negative → unlimited, fractional → floored (`NaN` used to queue every toast forever).
- New store option `createToastStore(config, { onError })` receives every caught error with its `source`; default logs with `console.error`.
- New `swipeDirection` option (`"left" | "right" | "up" | "down"` or a list; default `"right"`).
- Randomized lifecycle-invariant test suite (250 seeded sequences) plus robustness tests.

### vue-toastflow

- A toast shown while the only other toast in its stack is leaving no longer appears below it and jumps up afterwards.
- Scrollable bottom stacks stay pinned to the newest toast after scroll mode activates.
- A button with both `dismissOnClick` and `dismissAfterClick` dismisses once (a standalone `<Toast>` emitted `dismiss` twice).
- `createToastflow(config, { onError })`: caught errors (hooks, listeners, loading resolvers, sanitizer, createdAt formatter) are logged only in development and silent in production builds unless you pass a handler. Container misconfiguration warnings are development-only too.
- Swipe to dismiss in any configured direction (`swipeDirection`), with `touch-action` matched to the swipe axis.

### Docs & site

- AI assistant panel no longer overlays the page without a background; it pushes the content like Docus does.
- Gradient "Ask AI" button in the docs header and on the playground (opens the docs with the assistant open).
- Playground is server-rendered and hydrated when idle — no "Loading playground" placeholder; SSR-stable form ids.
- New FAQ page with FAQPage structured data, a definition block on the overview, richer `SoftwareApplication` schema, and docs for the new guarantees and previously undocumented exports.

## 1.4.0-beta.0 — beta: toastflow-core 1.4.0-beta.0 · vue-toastflow 1.4.0-beta.0 · nuxt-toastflow 1.1.1-beta.0

### toastflow-core

- `ToastInstance.phase` is now a required type field (it was always set at runtime).
- `update()` is a no-op for toasts that are already leaving or being cleared.
- `resume()` no longer starts a new timer (or emits `timer-reset`) for a toast that is already leaving.

### vue-toastflow

- `toastStoreKey` is exported so a subtree can provide its own store.
- Move transitions still running when `<ToastContainer>` unmounts, or when a moving toast leaves, are cleaned up.
- Container misconfiguration warnings are tracked per store, so a subtree with its own provided store can mount its own default container without a false "multiple containers" warning.
- Test files are no longer emitted into `dist` or included in the published package.
- First unit-test suite for the Vue package.

### Docs & site

- Reference fixes: `alignment` values, icon map, event semantics, `loading()` return type, Nuxt config serialization, `update()` validation.
- New docs: button `gap`/`contentGap`, lifecycle hooks in the configuration reference, `ToastCSSOverrides` keys, Nuxt `$toast` injection, standalone `<Toast>`/`<ToastProgress>`, duplicate semantics, custom store per subtree.
- Playground: share links no longer restore HTML rendering, state from the URL is validated, "Update last" tracks dismissed toasts, reset restores the initial state, snippets match the buttons, new controls for `showIcon`, `theme`, `css`, and the `custom` type.
- Landing copy corrected (bundle size, Vue 3.4+ peer range).
- Site content uses the built-in `node:sqlite` connector instead of the native `better-sqlite3` addon (Node >= 22.5).

### Tooling

- Dependencies updated to latest (Nuxt 4.6, Docus 5.15, Vite 8.3, Vitest 5, tsup 9, ESLint 10.14). `@nuxtjs/sitemap` stays on 8.x (9.x needs `@nuxtjs/robots` 7, Docus ships 6).
- Site declares the `@tiptap/*` peers of `@nuxt/ui` directly so they resolve to one version (mixed 3.27/3.32 copies broke Vite dependency optimization in dev).

## 2026-08-31

### toastflow-core 1.3.0

- `show()` accepts a full payload object plus an options argument; options override everything except `title`/`description`.
- `update()` re-runs placement: changing `position`/`containerId` moves the toast, applies capacity rules (evict or queue) and backfills the old position from its queue.
- Eviction frees as many slots as needed for a smaller per-toast `maxVisible` without draining queued toasts.
- Dismissing a toast twice (or `dismiss` + `dismissAll`) no longer re-runs `onClose`/`onUnmount`.
- Updates and duplicate re-shows keep a hovered toast's timer paused.
- `resume()` without a preceding `pause()` cancels the old timeout.
- `loading()` success/error reset only `duration`/`progressBar` back to the global config.
- Renamed `isNumberFinite` to `isPositiveFiniteNumber`.

### vue-toastflow 1.3.0

- `toast.show()` overload matches the widened core signature.
- Mouse leave always resumes a toast paused by hovering, even if `pauseOnHover` changed mid-hover.
- Aria labels strip HTML only when `supportHtml` is enabled.
- Container z-index is driven only by toasts belonging to that container.

### nuxt-toastflow 1.1.0

- `useToast()`/`toast` proxy is SSR-safe: no-ops instead of crashes, ignores thenable/reactivity probes, supports spread and `Object.keys`.

## 2026-07-12

### toastflow-core 1.2.3 · vue-toastflow 1.2.1 · nuxt-toastflow 1.0.3

- Multiple containers: `<ToastContainer id>`, `containerId` option, `dismissAll({ containerId })`, per container + position queues and duplicate detection.
- Headless slot API (`<ToastContainer v-slot="{ toast, ui }">`) and `toastflow-core` as a standalone zero-dependency engine.
- Nuxt module with auto-imports, generated client-only plugin, config in `nuxt.config`.
- Sanitizer hook, focus handoff on dismiss, interruption-safe stack move animation.

Earlier history: see git tags.
