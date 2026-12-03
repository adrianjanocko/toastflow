<script setup lang="ts">
import { defineComponent, h, markRaw } from "vue";
import { toast } from "vue-toastflow";

// "Show" on a docs code block: runs the same call the snippet shows.
// Keep each runner in sync with its snippet. Under a tabbed code group, list
// one runner per tab in tab order ("a,b,-"); "-" hides Show for that tab.
const props = defineProps<{ name: string }>();

const root = useTemplateRef<HTMLElement>("root");
// The code block (or code group) right before the marker; client only.
const target = shallowRef<HTMLElement | null>(null);
const activeIndex = ref(0);
const names = computed(() => props.name.split(",").map((n) => n.trim()));
const activeName = computed(() => {
  const name = names.value[names.value.length > 1 ? activeIndex.value : 0];
  return name && name !== "-" && name in RUNNERS ? name : null;
});

function readActiveTab() {
  const tabs = [...(target.value?.querySelectorAll('[role="tab"]') ?? [])];
  const index = tabs.findIndex(
    (tab) => tab.getAttribute("aria-selected") === "true",
  );
  activeIndex.value = Math.max(0, index);
}

let observer: MutationObserver | undefined;

onMounted(() => {
  const block = root.value?.previousElementSibling;
  if (!(block instanceof HTMLElement)) {
    return;
  }
  target.value = block;
  if (names.value.length > 1) {
    readActiveTab();
    observer = new MutationObserver(readActiveTab);
    observer.observe(block, {
      subtree: true,
      attributes: true,
      attributeFilter: ["aria-selected"],
    });
  }
});

onBeforeUnmount(() => observer?.disconnect());

function run() {
  if (activeName.value) {
    void RUNNERS[activeName.value]?.();
  }
}

function wait(ms: number) {
  return new Promise((resolve) => setTimeout(resolve, ms));
}

// Stand-ins for the icon components the snippets import.
const GiftIcon = markRaw(
  defineComponent({
    render: () =>
      h(
        "svg",
        {
          viewBox: "0 0 24 24",
          fill: "none",
          stroke: "currentColor",
          "stroke-width": 2,
        },
        [
          h("path", {
            d: "M3 8h18v4H3zM12 8v13M19 12v9H5v-9M7.5 8a2.5 2.5 0 1 1 4.5-1.5A2.5 2.5 0 1 1 16.5 8",
          }),
        ],
      ),
  }),
);
const SHARE_SVG =
  '<svg viewBox="0 0 24 24" width="16" height="16" fill="none" stroke="currentColor" stroke-width="2"><path d="M4 12v7a1 1 0 0 0 1 1h14a1 1 0 0 0 1-1v-7M16 6l-4-4-4 4M12 2v14"/></svg>';

// The "brand" theme class from the styling snippet, added once on demand.
function ensureBrandTheme() {
  if (document.getElementById("docs-brand-theme")) {
    return;
  }
  const style = document.createElement("style");
  style.id = "docs-brand-theme";
  style.textContent = `.tf-toast-accent--brand {
  --tf-toast-bg: #ecfeff;
  --tf-toast-color: #164e63;
  --tf-toast-border-color: #67e8f9;
  --tf-toast-title-color: #0e7490;
  --tf-toast-description-color: #155e75;
  --tf-toast-progress-bg: color-mix(in srgb, #0891b2 20%, transparent);
  --tf-toast-progress-bar-bg: #0891b2;
  --tf-toast-icon-color: #0891b2;
}`;
  document.head.append(style);
}

const RUNNERS: Record<string, () => void | Promise<void>> = {
  "theme-class": () => {
    ensureBrandTheme();
    toast.info({
      title: "Release",
      description: "v1.0.0 is out.",
      theme: "brand",
    });
  },
  "html-support": () => {
    toast.info({
      title: "<strong>Release</strong>",
      description: 'Read <a href="/changelog">changelog</a>',
      supportHtml: true,
    });
  },
  // pause/resume spread out so the stopped progress bar is visible.
  "manual-pause": async () => {
    const id = toast.info({ title: "Session expires soon", duration: 10000 });
    await wait(1200);
    toast.pause(id);
    await wait(2000);
    toast.resume(id);
  },
  // $fetch replaced by a short wait.
  "save-profile": () => {
    void toast.loading(wait(1400), {
      loading: { title: "Saving profile" },
      success: { title: "Profile saved" },
      error: { title: "Save failed" },
    });
  },
  "config-per-toast": () => {
    toast.warning({
      title: "Server maintenance",
      position: "bottom-center",
      duration: 15000,
      closeOnClick: true,
      buttons: {
        alignment: "bottom-right",
        buttons: [{ label: "Dismiss" }],
      },
    });
  },
  "created-at-formatter": () => {
    toast.info({
      title: "Backup finished",
      showCreatedAt: true,
      createdAtFormatter: (createdAt) =>
        new Date(createdAt).toLocaleTimeString([], {
          hour: "2-digit",
          minute: "2-digit",
        }),
    });
  },
  "icons-and-buttons": () => {
    toast.show({
      type: "custom",
      title: "Your gift is here",
      icon: GiftIcon,
      buttons: {
        buttons: [{ label: "Open" }, { html: SHARE_SVG, ariaLabel: "Share" }],
      },
    });
  },
  "buttons-config": () => {
    toast.info({
      title: "Changes saved",
      buttons: {
        alignment: "bottom-right",
        layout: "row",
        buttons: [
          {
            label: "Undo",
            onClick(ctx) {
              console.log("Undo", ctx.id);
            },
          },
        ],
      },
    });
  },
  move: async () => {
    const id = toast.show({ type: "info", title: "Syncing" });
    await wait(1200);
    toast.update(id, { position: "bottom-left" });
  },
  "dismiss-one": async () => {
    const id = toast.info({ title: "Dismissed in a second", duration: 0 });
    await wait(1000);
    toast.dismiss(id);
  },
  "dismiss-all": async () => {
    for (const title of ["First", "Second", "Third"]) {
      toast.info({ title, duration: 0 });
    }
    await wait(1200);
    toast.dismissAll();
  },
  "payload-object": () => {
    toast.show({ type: "success", title: "Saved", description: "Done" });
  },
  "title-options": () => {
    toast.show("Saved", { type: "success", description: "Done" });
  },
  "typed-helper": () => {
    toast.success({ title: "Saved", description: "Done" });
  },
  "payload-plus-options": () => {
    toast.show(
      { type: "success", title: "Saved" },
      { duration: 1000, position: "bottom-center" },
    );
  },
  "per-toast-override": () => {
    toast.info({
      title: "Maintenance",
      description: "At 22:00 UTC",
      position: "bottom-center",
      duration: 15000,
      closeOnClick: true,
      progressAlignment: "left-to-right",
    });
  },
  // Same calls as the snippet, spaced out so each step is visible.
  "update-and-dismiss": async () => {
    const id = toast.warning({
      title: "Low disk space",
      description: "Only 1 GB left",
    });
    await wait(1400);
    toast.update(id, { title: "Disk space restored", type: "success" });
    await wait(1800);
    toast.dismiss(id);
  },
  "swipe-direction": () => {
    toast.info("Flick me up", { swipeToDismiss: true, swipeDirection: "up" });
  },
  "progress-bar": () => {
    toast.info({
      title: "Uploading",
      duration: 8000,
      progressBar: true,
      progressAlignment: "left-to-right",
    });
  },
  // upload() replaced by a short wait.
  "manual-progress": async () => {
    const total = 4;
    const id = toast.show({
      type: "loading",
      title: "Uploading",
      description: `0 of ${total} files`,
      progress: 0,
    });
    for (let index = 0; index < total; index++) {
      await wait(700);
      toast.update(id, {
        description: `${index + 1} of ${total} files`,
        progress: (index + 1) / total,
      });
    }
  },
  "manual-progress-done": async () => {
    const total = 4;
    const id = toast.show({
      type: "loading",
      title: "Uploading",
      description: `0 of ${total} files`,
      progress: 0,
    });
    for (let index = 0; index < total - 1; index++) {
      await wait(700);
      toast.update(id, {
        description: `${index + 1} of ${total} files`,
        progress: (index + 1) / total,
      });
    }
    await wait(700);
    toast.update(id, {
      type: "success",
      title: "Upload complete",
      description: `${total} files uploaded`,
      progress: null,
    });
  },
  // fetch("/api/import") replaced by a fake request.
  "loading-helper": () => {
    toast.loading(() => wait(1600).then(() => ({ count: 128 })), {
      loading: { title: "Importing", description: "Processing file" },
      success: (data) => ({
        title: "Import complete",
        description: `${data.count} records saved`,
        duration: 6000,
      }),
      error: (err) => ({
        title: "Import failed",
        description: err instanceof Error ? err.message : "Unknown error",
        duration: 10000,
      }),
    });
  },
  "action-button": () => {
    toast.info({
      title: "File archived",
      description: "Use an action when the user can recover immediately.",
      buttons: {
        alignment: "bottom-right",
        buttons: [
          {
            id: "undo",
            label: "Undo",
            dismissAfterClick: true,
            onClick() {
              toast.success({ title: "Restored" });
            },
          },
        ],
      },
    });
  },
  "layout-row": () => {
    toast.info({
      title: "Release 1.2.0",
      buttons: { layout: "row", buttons: [{ label: "Open changelog" }] },
    });
  },
  "layout-column": () => {
    toast.info({
      title: "Release 1.2.0",
      buttons: {
        layout: "column",
        buttons: [{ label: "Open changelog" }, { label: "Remind me later" }],
      },
    });
  },
  "close-interactions": () => {
    toast.warning({ title: "Action required", closeOnClick: true });
  },
  "created-at": () => {
    toast.default({
      title: "Background sync",
      showCreatedAt: true,
      createdAtFormatter(ts) {
        return new Date(ts).toLocaleTimeString();
      },
    });
  },
  loading: () => {
    void toast.loading(new Promise((resolve) => setTimeout(resolve, 900)), {
      loading: { title: "Saving" },
      success: { title: "Saved" },
      error: { title: "Failed" },
    });
  },
  update: () => {
    const id = toast.show({
      type: "loading",
      title: "Uploading",
      description: "Waiting for the update call...",
      duration: 0,
      progressBar: false,
    });
    setTimeout(() => {
      toast.update(id, {
        type: "success",
        title: "Upload complete",
        description: "The same toast id was patched in place.",
        duration: 3500,
        progressBar: true,
      });
    }, 900);
  },
  "inline-override": () => {
    toast.custom({
      title: "Runtime accent",
      description: "One-off color override, inherited global structure.",
      css: {
        bg: "#450a0a",
        color: "#fff1f2",
        titleColor: "#ffe4e6",
        descriptionColor: "#fecdd3",
        borderColor: "#fb7185",
        iconColor: "#fbbf24",
        progressBg: "color-mix(in srgb, #fbbf24 20%, transparent)",
        progressBarBg: "#fbbf24",
      },
    });
  },
  "overview-basic": () => {
    toast.success({ title: "Saved", description: "Your changes are live." });
  },
  // fetch("/api/save") replaced by a fake request (also below).
  "overview-loading": () => {
    void toast.loading(wait(1200), {
      loading: { title: "Saving" },
      success: { title: "Saved" },
      error: { title: "Failed" },
    });
  },
  "styling-global": () => {
    toast.info({
      title: "Global variables",
      description: "Font, radius, and color tokens from :root.",
    });
  },
  "swipe-to-dismiss": () => {
    toast.info("Swipe me away", { swipeToDismiss: true });
  },
  "button-spacing": () => {
    toast.info({
      title: "Release 1.2.0",
      buttons: {
        gap: "12px",
        contentGap: "16px",
        buttons: [{ label: "Open changelog" }, { label: "Later" }],
      },
    });
  },
  // useToast() returns this same toast API.
  "nuxt-toast": () => {
    toast.success({ title: "Saved" });
  },
  "nuxt-use-toast": () => {
    toast.success({ title: "Saved" });
  },
  // The snippet updates right away; delayed so both states are visible.
  "update-by-id": async () => {
    const id = toast.show({ type: "loading", title: "Uploading", duration: 0 });
    await wait(1200);
    toast.update(id, {
      type: "success",
      title: "Upload complete",
      duration: 3000,
    });
  },
  "per-toast-functions": () => {
    toast.show({
      type: "success",
      title: "Saved",
      showCreatedAt: true,
      createdAtFormatter: (createdAt) =>
        new Date(createdAt).toLocaleTimeString(),
    });
  },
  "request-flow": () => {
    void toast.loading(wait(1200), {
      loading: { title: "Saving" },
      success: { title: "Saved" },
      error: { title: "Failed" },
    });
  },
  "update-later": async () => {
    const id = toast.show({ type: "loading", title: "Uploading", duration: 0 });
    await wait(1200);
    toast.update(id, { type: "success", title: "Done", duration: 3000 });
  },
  // Rendered by <DocsHeadlessContainer> through the headless slot.
  "headless-basic": () => {
    toast.info({
      containerId: "docs-headless",
      title: "Rendered by your slot",
      description: "Title, description and a close button — your markup.",
      progressBar: false,
    });
  },
  "headless-actions": () => {
    toast.info({
      containerId: "docs-headless",
      title: "File archived",
      description: "Buttons come from ui.buttons.items.",
      progressBar: false,
      buttons: {
        buttons: [
          { label: "Undo", dismissAfterClick: true },
          { label: "View" },
        ],
      },
    });
  },
  "headless-progress": () => {
    toast.info({
      containerId: "docs-headless",
      title: "Uploading",
      description: "The bar comes from ui.progress.",
      duration: 5000,
      progressBar: true,
    });
  },
  "headless-close": () => {
    toast.info({
      containerId: "docs-headless",
      title: "Close it yourself",
      description: "ui.getCloseProps() wires the close button.",
      duration: 0,
      progressBar: false,
    });
  },
  "live-success": () => {
    toast.success({ title: "Saved", description: "Your changes are live." });
  },
  "live-loading": () => {
    void toast.loading(wait(1200), {
      loading: { title: "Saving" },
      success: { title: "Saved" },
      error: { title: "Failed" },
    });
  },
  "live-action": () => {
    toast.info({
      title: "File archived",
      buttons: {
        alignment: "bottom-right",
        buttons: [
          {
            label: "Undo",
            dismissAfterClick: true,
            onClick() {
              toast.success({ title: "Restored" });
            },
          },
        ],
      },
    });
  },
  "accent-color": () => {
    toast.custom({
      title: "One color, four tokens",
      css: { accentColor: "#0891b2" },
    });
  },
};
</script>

<template>
  <!-- Marker after the code block; the button itself is teleported into the
       block, next to its Copy button. -->
  <span ref="root" class="docs-run" aria-hidden="true">
    <Teleport v-if="target && activeName" :to="target">
      <!-- Inline !important: code groups force children static from a
           Tailwind layer, which beats any unlayered rule. -->
      <button
        type="button"
        class="docs-run__button"
        style="position: absolute !important"
        @click="run"
      >
        <UIcon name="i-tabler-player-play" class="size-3.5" />
        Show
      </button>
    </Teleport>
  </span>
</template>

<style>
.docs-run {
  display: none;
}

/* Copy sits at top/end 11px and is 28px square; Show goes to its left. */
.docs-run__button {
  top: 11px;
  right: calc(11px + 28px + 6px);
  z-index: 1;
  display: inline-flex;
  align-items: center;
  gap: 0.25rem;
  height: 28px;
  padding: 0 0.5rem;
  border: 1px solid #27272a;
  border-radius: 6px;
  background: #000;
  color: #e4e4e7;
  font-size: 0.75rem;
  font-weight: 600;
  cursor: pointer;
  transition:
    background-color 120ms ease,
    border-color 120ms ease;
}

.docs-run__button:hover {
  border-color: #3f3f46;
  background: #18181b;
}

.docs-run__button:focus-visible {
  outline: 2px solid var(--site-blue);
  outline-offset: 2px;
}
</style>
