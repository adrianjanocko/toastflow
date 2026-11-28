<script setup lang="ts">
import { computed, ref, watch } from "vue";
import {
  TabsContent,
  TabsIndicator,
  TabsList,
  TabsRoot,
  TabsTrigger,
} from "reka-ui";

const pg = usePlayground();

const tab = ref<"vue" | "nuxt" | "events">("vue");
const copied = ref<"" | "code" | "link">("");
let copiedTimer: ReturnType<typeof setTimeout> | undefined;

const VUE_IMPORT = "import { toast } from 'vue-toastflow';\n\n";

const nuxtSnippet = computed(() =>
  pg.codeSnippet.value.replace(
    VUE_IMPORT,
    "// `toast` is auto-imported by nuxt-toastflow\n",
  ),
);

const activeCode = computed(() =>
  tab.value === "nuxt" ? nuxtSnippet.value : pg.codeSnippet.value,
);

watch(tab, (value) => {
  if (value === "events") {
    pg.unreadEvents.value = 0;
  }
});

function markCopied(kind: "code" | "link") {
  copied.value = kind;
  clearTimeout(copiedTimer);
  copiedTimer = setTimeout(() => {
    copied.value = "";
  }, 1600);
}

async function copyCode() {
  await navigator.clipboard?.writeText(activeCode.value);
  markCopied("code");
}

async function copyLink() {
  const link = pg.buildShareLink();
  if (link) {
    await navigator.clipboard?.writeText(link);
    markCopied("link");
  }
}
</script>

<template>
  <section class="code-panel" aria-label="Generated code">
    <TabsRoot v-model="tab" class="code-panel__tabs">
      <div class="code-panel__head">
        <TabsList class="code-panel__list" aria-label="Output">
          <TabsIndicator class="code-panel__indicator" />
          <TabsTrigger value="vue" class="code-panel__tab">
            <UIcon name="i-tabler-brand-vue" class="size-4" /> Vue
          </TabsTrigger>
          <TabsTrigger value="nuxt" class="code-panel__tab">
            <UIcon name="i-tabler-brand-nuxt" class="size-4" /> Nuxt
          </TabsTrigger>
          <TabsTrigger value="events" class="code-panel__tab">
            Events
            <span
              v-if="pg.unreadEvents.value && tab !== 'events'"
              class="code-panel__badge"
            >
              {{ pg.unreadEvents.value > 99 ? "99+" : pg.unreadEvents.value }}
            </span>
          </TabsTrigger>
        </TabsList>
      </div>

      <TabsContent value="vue" class="code-panel__body">
        <UiAutoHeight><UiCode :code="pg.codeSnippet.value" /></UiAutoHeight>
      </TabsContent>
      <TabsContent value="nuxt" class="code-panel__body">
        <UiAutoHeight><UiCode :code="nuxtSnippet" /></UiAutoHeight>
      </TabsContent>
      <TabsContent value="events" class="code-panel__body">
        <ol v-if="pg.eventLog.value.length" class="code-panel__events">
          <li v-for="entry in pg.eventLog.value" :key="entry.id">
            <p class="code-panel__event-head">
              <strong>{{ entry.label }}</strong>
              <time>{{ entry.timestamp }}</time>
            </p>
            <pre>{{ entry.detail }}</pre>
          </li>
        </ol>
        <p v-else class="code-panel__empty">
          Show a toast. Calls and hooks appear here.
        </p>
      </TabsContent>
    </TabsRoot>

    <footer class="code-panel__foot">
      <template v-if="tab === 'events'">
        <UiButton
          size="sm"
          variant="ghost"
          icon="i-tabler-trash"
          class="code-panel__dark-btn"
          :disabled="!pg.eventLog.value.length"
          @click="pg.clearEventLog()"
        >
          Clear
        </UiButton>
      </template>
      <template v-else>
        <UiButton
          size="sm"
          variant="ghost"
          :icon="copied === 'link' ? 'i-tabler-check' : 'i-tabler-link'"
          class="code-panel__dark-btn"
          @click="copyLink"
        >
          {{ copied === "link" ? "Link copied" : "Share setup" }}
        </UiButton>
        <button type="button" class="code-panel__copy" @click="copyCode">
          <UIcon
            :name="copied === 'code' ? 'i-tabler-check' : 'i-tabler-copy'"
            class="size-4"
          />
          {{ copied === "code" ? "Copied" : "Copy code" }}
        </button>
      </template>
    </footer>
  </section>
</template>

<style>
/* Always dark: code reads best on a fixed dark surface in both themes. */
.code-panel {
  display: flex;
  min-height: 0;
  flex-direction: column;
  border: 1px solid #1f1f23;
  border-radius: var(--site-radius-lg);
  background: #000;
  color: #e4e4e7;
  overflow: hidden;
}

.code-panel__tabs {
  display: flex;
  min-height: 0;
  flex: 1;
  flex-direction: column;
}

.code-panel__head {
  padding: 0.5rem;
  border-bottom: 1px solid #1f1f23;
}

.code-panel__list {
  position: relative;
  display: flex;
  gap: 0.25rem;
}

.code-panel__indicator {
  position: absolute;
  bottom: 0;
  left: 0;
  width: var(--reka-tabs-indicator-size);
  height: 100%;
  border-radius: 6px;
  background: #1c1c20;
  transform: translateX(var(--reka-tabs-indicator-position));
  transition:
    transform 180ms ease,
    width 180ms ease;
}

.code-panel__tab {
  position: relative;
  display: inline-flex;
  height: 2rem;
  align-items: center;
  gap: 0.375rem;
  padding: 0 0.75rem;
  border-radius: 6px;
  font-size: 0.8125rem;
  font-weight: 600;
  color: #a1a1aa;
  cursor: pointer;
}

.code-panel__tab[data-state="active"] {
  color: #fff;
}

.code-panel__tab:focus-visible {
  outline: 2px solid var(--site-blue);
}

.code-panel__badge {
  display: inline-grid;
  min-width: 1.125rem;
  height: 1.125rem;
  place-items: center;
  padding: 0 0.25rem;
  border-radius: 999px;
  background: var(--site-blue);
  font-size: 0.6875rem;
  color: #fff;
}

.code-panel__body {
  min-height: 0;
  flex: 1;
  overflow: auto;
  padding: 1rem 1.125rem;
}

.code-panel__body:focus-visible {
  outline: 2px solid var(--site-blue);
  outline-offset: -2px;
}

.code-panel__events {
  display: grid;
  gap: 0.75rem;
}

.code-panel__events li {
  padding-bottom: 0.75rem;
  border-bottom: 1px solid #1f1f23;
}

.code-panel__event-head {
  display: flex;
  justify-content: space-between;
  font-size: 0.8125rem;
}

.code-panel__event-head time {
  color: #71717a;
}

.code-panel__events pre {
  margin-top: 0.375rem;
  white-space: pre-wrap;
  overflow-wrap: anywhere;
  font-family: var(--font-mono);
  font-size: 0.75rem;
  color: #a1a1aa;
}

.code-panel__empty {
  font-size: 0.875rem;
  color: #71717a;
}

.code-panel__foot {
  display: flex;
  align-items: center;
  justify-content: flex-end;
  gap: 0.5rem;
  padding: 0.5rem;
  border-top: 1px solid #1f1f23;
}

.code-panel__dark-btn.ui-btn {
  color: #a1a1aa;
}

.code-panel__dark-btn.ui-btn:hover:not(:disabled) {
  background: #1c1c20;
  color: #fff;
}

.code-panel__copy {
  display: inline-flex;
  height: 2.25rem;
  align-items: center;
  gap: 0.4rem;
  padding: 0 1rem;
  border-radius: var(--site-radius-sm);
  background: #fff;
  font-size: 0.875rem;
  font-weight: 700;
  color: #000;
  cursor: pointer;
}

.code-panel__copy:hover {
  background: #e4e4e7;
}

.code-panel__copy:focus-visible {
  outline: 2px solid var(--site-blue);
  outline-offset: 2px;
}

@media (prefers-reduced-motion: reduce) {
  .code-panel__indicator {
    transition: none;
  }
}
</style>
