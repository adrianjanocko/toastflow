<script setup lang="ts">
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

const RUNNERS: Record<string, () => void | Promise<void>> = {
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
