<script setup lang="ts">
import { computed, ref } from "vue";

defineProps<{
  version: string;
}>();

const COMMANDS = {
  vue: "npm install vue-toastflow",
  nuxt: "npm install nuxt-toastflow",
} as const;

const TARGETS = [
  { value: "vue", label: "Vue", icon: "i-tabler-brand-vue" },
  { value: "nuxt", label: "Nuxt", icon: "i-tabler-brand-nuxt" },
] as const;

const target = ref<"vue" | "nuxt">("vue");
const copied = ref(false);
let copiedTimer: ReturnType<typeof setTimeout> | undefined;

const command = computed(() => COMMANDS[target.value]);

async function copy() {
  if (!(await copyToClipboard(command.value))) {
    return;
  }
  copied.value = true;
  clearTimeout(copiedTimer);
  copiedTimer = setTimeout(() => {
    copied.value = false;
  }, 1600);
}
</script>

<template>
  <section class="hero" aria-labelledby="home-title">
    <a
      class="hero__badge"
      href="https://github.com/adrianjanocko/toastflow/blob/main/CHANGELOG.md"
      target="_blank"
      rel="noopener"
      :aria-label="`Version ${version}: see what is new`"
    >
      <span class="hero__bars" aria-hidden="true">
        <span class="site-slant" /><span class="site-slant" /><span
          class="site-slant"
        />
      </span>
      v{{ version }}
      <UIcon
        name="i-tabler-arrow-up-right"
        class="hero__badge-arrow size-3.5"
      />
    </a>
    <h1 id="home-title" class="hero__title">
      Toast notifications for Vue and Nuxt
    </h1>
    <p class="hero__lead">
      Accessible and typed. 4 kB core, 22 kB with Vue. Try it below.
    </p>
    <div class="hero__row">
      <div class="hero__command">
        <span class="hero__tabs" role="group" aria-label="Framework">
          <button
            v-for="item in TARGETS"
            :key="item.value"
            type="button"
            :aria-pressed="target === item.value"
            @click="target = item.value"
          >
            <UIcon :name="item.icon" class="size-4" />
            {{ item.label }}
          </button>
        </span>
        <code>{{ command }}</code>
        <button
          type="button"
          class="hero__copy"
          :aria-label="`Copy: ${command}`"
          @click="copy"
        >
          <UIcon
            :name="copied ? 'i-tabler-check' : 'i-tabler-copy'"
            class="size-4"
          />
        </button>
      </div>
      <UiButton size="lg" to="/docs/vue/quick-start" icon="i-tabler-book">
        Docs
      </UiButton>
    </div>
  </section>
</template>

<style>
.hero {
  display: grid;
  justify-items: center;
  gap: 1.25rem;
  padding: 2rem 0 1rem;
  text-align: center;
}

.hero__badge {
  display: inline-flex;
  align-items: center;
  gap: 0.5rem;
  height: 1.75rem;
  padding: 0 0.75rem 0 0.5rem;
  border: 1px solid var(--site-line);
  border-radius: 999px;
  font-size: 0.8125rem;
  font-weight: 600;
  font-variant-numeric: tabular-nums;
  color: var(--site-muted);
  transition:
    background-color 150ms ease,
    border-color 150ms ease,
    color 150ms ease;
}

.hero__badge:hover,
.hero__badge:focus-visible {
  border-color: var(--site-text);
  background: var(--site-text);
  color: var(--site-bg);
}

.hero__badge:focus-visible {
  outline: 2px solid var(--site-blue);
  outline-offset: 2px;
}

.hero__badge-arrow {
  margin-left: -0.125rem;
  opacity: 0.6;
}

/* The middle bar is the text color; keep it visible on the filled badge. */
.hero__badge:hover .hero__bars span:nth-child(2),
.hero__badge:focus-visible .hero__bars span:nth-child(2) {
  background: var(--site-bg);
}

.hero__bars {
  display: inline-flex;
  gap: 2px;
}

.hero__bars span {
  width: 0.75rem;
  height: 0.5rem;
}

.hero__bars span:nth-child(1) {
  background: var(--site-blue);
}

.hero__bars span:nth-child(2) {
  background: var(--site-text);
}

.hero__bars span:nth-child(3) {
  background: var(--site-green);
}

.hero__title {
  max-width: 16ch;
  font-size: clamp(2.5rem, 6.5vw, 5.5rem);
  font-weight: 800;
  line-height: 0.95;
  letter-spacing: -0.045em;
  text-wrap: balance;
}

.hero__lead {
  font-size: 1.125rem;
  line-height: 1.5;
  color: var(--site-muted);
}

/* Small screens: two balanced lines instead of one long one. */
@media (max-width: 850px) {
  .hero__lead {
    max-width: 360px;
    margin-inline: auto;
    text-wrap: balance;
  }
}

.hero__row {
  display: flex;
  flex-wrap: wrap;
  justify-content: center;
  gap: 0.5rem;
  margin-top: 0.5rem;
}

/* Same height as the lg button next to it. */
.hero__command {
  display: flex;
  width: 28rem;
  max-width: calc(100vw - 2rem);
  height: 2.75rem;
  align-items: center;
  gap: 0.625rem;
  padding: 0 0.25rem;
  border-radius: var(--site-radius-sm);
  background: #000;
  color: #fff;
  font-family: var(--font-mono);
  font-size: 0.875rem;
  text-align: left;
}

.dark .hero__command {
  border: 1px solid var(--site-line-strong);
}

.hero__command code {
  flex: 1;
  min-width: 0;
  overflow: hidden;
  text-overflow: ellipsis;
  white-space: nowrap;
}

.hero__tabs {
  display: flex;
  gap: 2px;
  padding: 2px;
  border-radius: 6px;
  background: #18181b;
  font-family: var(--font-sans);
}

.hero__tabs button {
  display: inline-flex;
  height: 1.875rem;
  align-items: center;
  gap: 0.3rem;
  padding: 0 0.5rem;
  border-radius: 5px;
  font-size: 0.8125rem;
  font-weight: 600;
  color: #a1a1aa;
  cursor: pointer;
}

.hero__tabs button[aria-pressed="true"] {
  background: #fff;
  color: #000;
}

.hero__copy {
  display: grid;
  width: 2.25rem;
  height: 2.25rem;
  place-items: center;
  border-radius: 6px;
  color: #a1a1aa;
  cursor: pointer;
}

.hero__copy:hover {
  background: #18181b;
  color: #fff;
}

.hero__tabs button:focus-visible,
.hero__copy:focus-visible {
  outline: 2px solid var(--site-blue);
  outline-offset: 1px;
}
</style>
