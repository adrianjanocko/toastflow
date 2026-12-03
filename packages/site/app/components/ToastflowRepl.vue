<script setup lang="ts">
import {
  computed,
  onBeforeUnmount,
  onErrorCaptured,
  onMounted,
  ref,
  shallowRef,
  type Component,
} from "vue";
import LoadingPanel from "@/components/LoadingPanel.vue";

type ReplFiles = Record<string, string>;

declare const __TOASTFLOW_CORE_VERSION__: string | undefined;
declare const __TOASTFLOW_LOCAL_DEV__: boolean | undefined;

const TOASTFLOW_CORE_VERSION = __TOASTFLOW_CORE_VERSION__ || "latest";
const VUE_TOASTFLOW_VERSION = __VUE_TOASTFLOW_VERSION__ || "latest";
const IS_LOCAL_DEV = Boolean(__TOASTFLOW_LOCAL_DEV__);

// Site look for the example chrome (heading, control buttons) in every
// preview, so the examples can keep their own minimal CSS. The `html body`
// prefix wins over the examples' own rules.
const PREVIEW_HEAD = `<style>
html body { margin: 0; background: #000; }
html body .demo-shell { gap: 16px; padding: 24px; color: #fafafa; font-family: "Schibsted Grotesk", system-ui, sans-serif; }
html body .demo-shell h3 { margin: 0; font-size: 18px; }
html body .demo-shell > div:first-child p { margin: 4px 0 0; color: #a1a1aa; font-size: 14px; }
html body .demo-shell .control-label { color: #71717a; font-size: 11px; font-weight: 600; letter-spacing: 0.04em; }
html body .demo-shell button { height: 34px; padding: 0 12px; border: 1px solid #232327; border-radius: 10px; background: #0f0f11; color: #fafafa; font: inherit; font-size: 13px; cursor: pointer; }
html body .demo-shell button:hover { border-color: #2e2e33; background: #17171a; }
</style>`;

const props = withDefaults(
  defineProps<{
    title?: string;
    description?: string;
    files: ReplFiles;
    mainFile?: string;
    height?: number;
    layout?: "horizontal" | "vertical";
    showImportMap?: boolean;
  }>(),
  {
    mainFile: "App.vue",
    height: 760,
    layout: "vertical",
    showImportMap: false,
  },
);

const ready = ref(false);
const errorMessage = ref("");
const runtimeError = ref("");
const replComponent = shallowRef<Component | null>(null);
const editorComponent = shallowRef<Component | null>(null);
const store = shallowRef<unknown>(null);

const statusLabel = computed(function () {
  if (runtimeError.value) {
    return "runtime-error";
  }
  if (errorMessage.value) {
    return "init-error";
  }
  if (ready.value) {
    return "ready";
  }
  return "loading";
});

const replHeight = computed(function () {
  return props.height ?? 760;
});

const replMobileHeight = computed(function () {
  return Math.min(Math.max(Math.round(replHeight.value * 0.58), 460), 620);
});

onErrorCaptured(function (error) {
  runtimeError.value =
    error instanceof Error
      ? `Vue REPL runtime error: ${error.message}`
      : "Vue REPL runtime error.";

  siteError(
    "The live example hit an error",
    "Reset the example or reload the page.",
  );
  if (import.meta.dev) {
    console.error("[toastflow-site] Vue REPL runtime error", error);
  }
  return false;
});

const CDN_CSS_PATTERN =
  /https:\/\/cdn\.jsdelivr\.net\/npm\/vue-toastflow@[^"'\s)]+\/dist\/vue-toastflow\.css/g;

function patchFilesForLocalDev(files: ReplFiles): ReplFiles {
  if (typeof window === "undefined") {
    return files;
  }

  const localCssUrl = `${window.location.origin}/@toastflow-local/vue/vue-toastflow.css`;

  return Object.fromEntries(
    Object.entries(files).map(([name, content]) => [
      name,
      content.replace(CDN_CSS_PATTERN, localCssUrl),
    ]),
  );
}

const shellEl = shallowRef<HTMLElement | null>(null);
let visibilityObserver: IntersectionObserver | null = null;

// The REPL bundle (editor + compiler) is heavy — defer loading it until the
// shell is near the viewport.
onMounted(function () {
  const el = shellEl.value;

  if (typeof IntersectionObserver === "undefined" || !el) {
    void initRepl();
    return;
  }

  visibilityObserver = new IntersectionObserver(
    function (entries) {
      if (entries.some((entry) => entry.isIntersecting)) {
        visibilityObserver?.disconnect();
        visibilityObserver = null;
        void initRepl();
      }
    },
    { rootMargin: "200px" },
  );
  visibilityObserver.observe(el);
});

onBeforeUnmount(function () {
  visibilityObserver?.disconnect();
  visibilityObserver = null;
});

async function initRepl() {
  if (ready.value) {
    return;
  }

  try {
    const [replModule, codeMirrorModule] = await Promise.all([
      import("@vue/repl"),
      import("@vue/repl/codemirror-editor"),
      import("@vue/repl/style.css"),
    ]);

    const { useStore, useVueImportMap, Repl } = replModule;
    const { importMap: builtinImportMap, vueVersion } = useVueImportMap();

    const localStore = useStore({
      builtinImportMap,
      vueVersion,
      showOutput: ref(true),
      outputMode: ref("preview"),
    });

    await localStore.setFiles(
      IS_LOCAL_DEV ? patchFilesForLocalDev(props.files) : props.files,
      props.mainFile,
    );

    localStore.setImportMap(
      {
        imports: IS_LOCAL_DEV
          ? {
              "toastflow-core": `${window.location.origin}/@toastflow-local/core/index.mjs`,
              "vue-toastflow": `${window.location.origin}/@toastflow-local/vue/toastflow.es.js`,
            }
          : {
              "toastflow-core": `https://cdn.jsdelivr.net/npm/toastflow-core@${TOASTFLOW_CORE_VERSION}/dist/index.mjs`,
              "vue-toastflow": `https://cdn.jsdelivr.net/npm/vue-toastflow@${VUE_TOASTFLOW_VERSION}/dist/toastflow.es.js`,
            },
      },
      true,
    );

    localStore.showOutput = true;
    localStore.outputMode = "preview";

    replComponent.value = Repl;
    editorComponent.value = codeMirrorModule.default;
    store.value = localStore;
    ready.value = true;
  } catch (error) {
    errorMessage.value =
      error instanceof Error
        ? `Failed to initialize Vue REPL: ${error.message}`
        : "Failed to initialize Vue REPL.";
    siteError(
      "The live example could not load",
      "Check your connection and reload the page.",
    );
    if (import.meta.dev) {
      console.error("[toastflow-site] Vue REPL init error", error);
    }
  }
}
</script>

<template>
  <div ref="shellEl" class="tf-repl-shell">
    <div v-if="title || description" class="tf-repl-header">
      <p v-if="title" class="tf-repl-title">{{ title }}</p>
      <p v-if="description" class="tf-repl-description">{{ description }}</p>
    </div>

    <ClientOnly>
      <div
        class="tf-repl-body"
        :data-repl-state="statusLabel"
        :style="{
          '--tf-repl-height': `${replHeight}px`,
          '--tf-repl-height-mobile': `${replMobileHeight}px`,
        }"
      >
        <component
          :is="replComponent"
          v-if="
            ready && replComponent && editorComponent && store && !runtimeError
          "
          :editor="editorComponent"
          :store="store"
          theme="dark"
          :preview-theme="true"
          :layout="layout"
          :layout-reverse="false"
          :show-import-map="showImportMap"
          :show-ts-config="false"
          :show-ssr-output="false"
          :show-open-source-map="false"
          :show-compile-output="false"
          :clear-console="true"
          :preview-options="{ headHTML: PREVIEW_HEAD }"
          :auto-resize="true"
          :split-pane-options="{
            codeTogglerText: 'Code',
            outputTogglerText: 'Preview',
          }"
        />

        <div v-else-if="runtimeError || errorMessage" class="tf-repl-fallback">
          {{ runtimeError || errorMessage }}
        </div>

        <LoadingPanel v-else label="Loading Vue REPL…" plain class="h-full" />
      </div>

      <template #fallback>
        <LoadingPanel label="Loading Vue REPL…" min-height="200px" plain />
      </template>
    </ClientOnly>
  </div>
</template>

<style scoped>
/* Same black code surface as the docs code blocks and the studio panel. */
.tf-repl-shell {
  margin: 1.5rem 0;
  overflow: hidden;
  border: 1px solid #1f1f23;
  border-radius: var(--site-radius-lg);
  background: #000;
  color: #e4e4e7;
}

.tf-repl-header {
  display: grid;
  gap: 0.25rem;
  padding: 0.875rem 1.25rem;
  border-bottom: 1px solid #1f1f23;
}

.tf-repl-title {
  margin: 0;
  color: #fff;
  font-size: 0.9375rem;
  font-weight: 700;
}

.tf-repl-description {
  margin: 0;
  color: #a1a1aa;
  font-size: 0.8125rem;
}

/* @vue/repl theme variables (it defines them on .vue-repl and .dark). */
.tf-repl-shell .tf-repl-body :deep(.vue-repl) {
  --bg: #000;
  --bg-soft: #0c0c0e;
  --border: #1f1f23;
  --text-light: #a1a1aa;
  --color-branding: #fff;
  --color-branding-dark: #93c5fd;
  --font-code: var(--font-mono);
}

/* The file tab bar ends in a hard-coded white (#1a1a1a in .dark) fade. */
.tf-repl-shell :deep(.import-map-wrapper) {
  /* Beats .dark .import-map-wrapper[data-v-…] from @vue/repl. */
  background: none !important;
}

/* Syntax colors live on .CodeMirror (light set, .dark set keyed to the
   page). Always use github-dark-default, like the docs code blocks. */
.tf-repl-shell :deep(.CodeMirror) {
  --base: #e6edf3;
  --symbols: #e6edf3;
  --brackets: #e6edf3;
  --comment: #8b949e;
  --keyword: #ff7b72;
  --important: #ff7b72;
  --qualifier: #ff7b72;
  --string: #a5d6ff;
  --number: #79c0ff;
  --function: #d2a8ff;
  --property: #79c0ff;
  --variable: #ffa657;
  --tags: #7ee787;
  --attribute: #79c0ff;
  --cursor: #fff;
  --selected-bg: #264f78;
  --selected-bg-non-focus: #1f2937;
}

.tf-repl-body {
  height: var(--tf-repl-height, 760px);
}

.tf-repl-body :deep(.vue-repl) {
  height: 100%;
}

.tf-repl-fallback {
  padding: 1.375rem;
  color: var(--ui-text-muted);
  font-size: 0.9rem;
}

@media (max-width: 768px) {
  .tf-repl-body {
    height: var(--tf-repl-height-mobile, 620px);
  }
}
</style>
