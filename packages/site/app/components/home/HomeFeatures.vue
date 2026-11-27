<script setup lang="ts">
import { onBeforeUnmount, onMounted, ref } from "vue";

type Feature = { icon: string; title: string; text: string };

const props = defineProps<{
  features: readonly Feature[];
}>();

const STEP_MS = 4000;

const list = ref<HTMLElement | null>(null);
const active = ref(0);
// Starts when the list scrolls into view, pauses while hovered, and never
// runs for people who prefer reduced motion.
const isRunning = ref(false);
const isHovered = ref(false);
const isReducedMotion = ref(false);
let observer: IntersectionObserver | undefined;

function select(index: number) {
  active.value = index;
}

function next() {
  active.value = (active.value + 1) % props.features.length;
}

onMounted(() => {
  isReducedMotion.value = window.matchMedia(
    "(prefers-reduced-motion: reduce)",
  ).matches;
  if (!list.value || typeof IntersectionObserver === "undefined") {
    return;
  }
  observer = new IntersectionObserver(
    ([entry]) => {
      isRunning.value = Boolean(entry?.isIntersecting);
    },
    { threshold: 0.4 },
  );
  observer.observe(list.value);
});

onBeforeUnmount(() => observer?.disconnect());
</script>

<template>
  <ul
    ref="list"
    class="features"
    :data-running="(isRunning && !isHovered && !isReducedMotion) || undefined"
    :data-static="isReducedMotion || undefined"
    @mouseenter="isHovered = true"
    @mouseleave="isHovered = false"
  >
    <li
      v-for="(feature, index) in features"
      :key="feature.title"
      class="features__item"
      :data-active="index === active || undefined"
      :style="{ '--step-ms': `${STEP_MS}ms` }"
      @click="select(index)"
    >
      <span
        class="features__bar"
        aria-hidden="true"
        @animationend="index === active && next()"
      />
      <UIcon :name="feature.icon" class="features__icon" />
      <h3>
        <button
          type="button"
          class="features__button"
          :aria-pressed="index === active"
          @click.stop="select(index)"
        >
          {{ feature.title }}
        </button>
      </h3>
      <p>{{ feature.text }}</p>
    </li>
  </ul>
</template>

<style>
.features {
  display: grid;
  gap: 2rem 1.5rem;
}

@media (min-width: 640px) {
  .features {
    grid-template-columns: repeat(2, minmax(0, 1fr));
  }
}

@media (min-width: 1100px) {
  .features {
    grid-template-columns: repeat(4, minmax(0, 1fr));
  }
}

.features__item {
  position: relative;
  display: grid;
  align-content: start;
  gap: 0.5rem;
  padding-top: 1.125rem;
  color: var(--site-faint);
  cursor: pointer;
  transition: color 300ms ease;
}

/* Track */
.features__item::before {
  content: "";
  position: absolute;
  top: 0;
  right: 0;
  left: 0;
  height: 2px;
  background: var(--site-line);
}

/* Fill: grows across the active item, then hands over to the next one. */
.features__bar {
  position: absolute;
  top: 0;
  left: 0;
  width: 0;
  height: 2px;
  background: var(--site-text);
}

.features__item[data-active] {
  color: var(--site-text);
}

/* Paused (off screen, hovered) keeps the fill where it is. */
.features__item[data-active] .features__bar {
  animation: features-fill var(--step-ms) linear forwards;
  animation-play-state: paused;
}

[data-running] .features__item[data-active] .features__bar {
  animation-play-state: running;
}

[data-static] .features__item[data-active] .features__bar {
  width: 100%;
  animation: none;
}

@keyframes features-fill {
  to {
    width: 100%;
  }
}

.features__item:hover {
  color: var(--site-muted);
}

.features__item[data-active]:hover {
  color: var(--site-text);
}

.features__icon {
  width: 1.5rem;
  height: 1.5rem;
}

.features__button {
  font-size: 1.0625rem;
  font-weight: 700;
  letter-spacing: -0.01em;
  color: inherit;
  text-align: left;
}

.features__button:focus-visible {
  outline: 2px solid var(--site-blue);
  outline-offset: 2px;
  border-radius: 2px;
}

.features__item p {
  max-width: 40ch;
  font-size: 0.9375rem;
  line-height: 1.55;
}

/* Reduced motion: no stepping, everything readable at once. */
[data-static] .features__item {
  color: var(--site-text);
}

[data-static] .features__item p {
  color: var(--site-muted);
}
</style>
