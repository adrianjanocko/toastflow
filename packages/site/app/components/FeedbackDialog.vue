<script setup lang="ts">
import { computed, defineAsyncComponent } from "vue";
import type { BooleanString, Mapping } from "@giscus/vue";
import {
  DialogClose,
  DialogContent,
  DialogDescription,
  DialogOverlay,
  DialogPortal,
  DialogRoot,
  DialogTitle,
  DialogTrigger,
} from "reka-ui";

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

// Loaded on demand: the giscus bundle only downloads when the dialog opens.
const Giscus = defineAsyncComponent(() => import("@giscus/vue"));

const giscus = (useRuntimeConfig().public.giscus ?? {}) as PublicRuntimeGiscus;
const colorMode = useColorMode();

const isConfigured = Boolean(
  giscus.repo && giscus.repoId && giscus.category && giscus.categoryId,
);

const theme = computed(() =>
  colorMode.value === "dark"
    ? (giscus.themeDark ?? "dark_dimmed")
    : (giscus.themeLight ?? giscus.theme ?? "light"),
);
</script>

<template>
  <DialogRoot v-if="isConfigured">
    <DialogTrigger as-child>
      <UiButton icon="i-tabler-message-circle">Leave feedback</UiButton>
    </DialogTrigger>
    <DialogPortal>
      <DialogOverlay class="feedback__overlay" />
      <DialogContent class="feedback">
        <header class="feedback__head">
          <DialogTitle class="feedback__title">Feedback</DialogTitle>
          <DialogClose as-child>
            <UiButton
              variant="ghost"
              size="sm"
              square
              icon="i-tabler-x"
              aria-label="Close"
            />
          </DialogClose>
        </header>
        <DialogDescription class="feedback__text">
          Questions, ideas and bug reports go to GitHub Discussions.
        </DialogDescription>
        <Giscus
          :repo="giscus.repo as `${string}/${string}`"
          :repo-id="giscus.repoId!"
          :category="giscus.category"
          :category-id="giscus.categoryId"
          :mapping="(giscus.mapping ?? 'pathname') as Mapping"
          :strict="(giscus.strict ?? '0') as BooleanString"
          input-position="top"
          :theme="theme"
          lang="en"
          loading="lazy"
          class="min-h-80"
        />
      </DialogContent>
    </DialogPortal>
  </DialogRoot>
</template>

<style>
.feedback__overlay {
  position: fixed;
  inset: 0;
  z-index: 70;
  background: rgb(0 0 0 / 0.5);
}

.feedback {
  position: fixed;
  top: 50%;
  left: 50%;
  z-index: 71;
  display: grid;
  width: min(40rem, calc(100vw - 2rem));
  max-height: calc(100vh - 4rem);
  gap: 0.75rem;
  padding: 1.25rem;
  overflow-y: auto;
  border: 1px solid var(--site-line);
  border-radius: var(--site-radius-lg);
  background: var(--site-bg);
  transform: translate(-50%, -50%);
}

.feedback__head {
  display: flex;
  align-items: center;
  justify-content: space-between;
}

.feedback__title {
  font-size: 1.25rem;
  font-weight: 800;
  letter-spacing: -0.02em;
}

.feedback__text {
  font-size: 0.875rem;
  color: var(--site-muted);
}
</style>
