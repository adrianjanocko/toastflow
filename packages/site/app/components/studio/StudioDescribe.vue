<script setup lang="ts">
import { computed, onBeforeUnmount, onMounted, ref } from "vue";

// One quiet line at the top of the composer: type, press Enter, the
// playground is set up and a toast appears.
const pg = usePlayground();

const prompt = ref("");

const EXAMPLES = [
  "Dark error with a Retry button",
  "Friendly success at the top, 3 seconds",
  "Monospace warning that stays until closed",
  "Info at the bottom left with a View button",
];
const exampleIndex = ref(0);
let rotate: ReturnType<typeof setInterval> | undefined;

const example = computed(() => EXAMPLES[exampleIndex.value]!);

onMounted(() => {
  rotate = setInterval(() => {
    exampleIndex.value = (exampleIndex.value + 1) % EXAMPLES.length;
  }, 3500);
});

onBeforeUnmount(() => clearInterval(rotate));

async function submit() {
  const value = prompt.value.trim() || EXAMPLES[exampleIndex.value]!;
  if (pg.isDescribing.value) {
    return;
  }
  prompt.value = value;
  await pg.describe(value);
}
</script>

<template>
  <form class="describe" @submit.prevent="submit">
    <UIcon
      :name="pg.isDescribing.value ? 'i-tabler-loader-2' : 'i-tabler-sparkles'"
      class="describe__icon"
      :data-busy="pg.isDescribing.value || undefined"
    />
    <label for="describe-input" class="sr-only">Describe a toast</label>
    <span class="describe__field">
      <!-- Animated stand-in for the placeholder, so each new example visibly
         replaces the last one. -->
      <span v-if="!prompt" class="describe__placeholder" aria-hidden="true">
        <Transition name="describe-swap" mode="out-in">
          <span :key="exampleIndex">Describe a toast… “{{ example }}”</span>
        </Transition>
      </span>
      <input
        id="describe-input"
        v-model="prompt"
        type="text"
        class="describe__input"
        maxlength="400"
        :placeholder="`Describe a toast… “${example}”`"
        :disabled="pg.isDescribing.value"
        autocomplete="off"
      />
    </span>
    <button
      type="submit"
      class="describe__submit"
      :disabled="pg.isDescribing.value"
      aria-label="Build the toast"
    >
      <kbd>Enter</kbd>
    </button>
  </form>
</template>

<style>
.describe {
  display: flex;
  align-items: center;
  gap: 0.625rem;
  padding: 0 0.75rem 0 1rem;
  border-bottom: 1px solid var(--site-line);
}

.describe:focus-within {
  background: var(--site-surface);
}

.describe__icon {
  width: 1.125rem;
  height: 1.125rem;
  flex-shrink: 0;
  background-image: linear-gradient(120deg, #0ea5e9, #8b5cf6 50%, #ec4899);
}

.describe__icon[data-busy] {
  animation: describe-spin 900ms linear infinite;
}

.describe__field {
  position: relative;
  display: flex;
  min-width: 0;
  flex: 1;
}

.describe__placeholder {
  position: absolute;
  inset: 0;
  display: flex;
  align-items: center;
  overflow: hidden;
  font-size: 0.875rem;
  color: var(--site-faint);
  white-space: nowrap;
  pointer-events: none;
}

/* The real placeholder stays for screen readers but is not painted. */
.describe__input::placeholder {
  color: transparent;
}

.describe-swap-enter-active,
.describe-swap-leave-active {
  transition:
    opacity 220ms ease,
    transform 220ms ease;
}

.describe-swap-enter-from {
  opacity: 0;
  transform: translateY(6px);
}

.describe-swap-leave-to {
  opacity: 0;
  transform: translateY(-6px);
}

.describe__input {
  min-width: 0;
  flex: 1;
  height: 2.75rem;
  background: transparent;
  font-size: 0.875rem;
  color: var(--site-text);
  outline: none;
}

.describe__submit kbd {
  display: inline-grid;
  height: 1.375rem;
  place-items: center;
  padding: 0 0.375rem;
  border: 1px solid var(--site-line-strong);
  border-bottom-width: 2px;
  border-radius: 4px;
  font-family: var(--font-mono);
  font-size: 0.6875rem;
  color: var(--site-muted);
}

.describe__submit:hover kbd {
  border-color: var(--site-text);
  color: var(--site-text);
}

.describe__submit:focus-visible {
  outline: 2px solid var(--site-blue);
  outline-offset: 2px;
  border-radius: 4px;
}

@keyframes describe-spin {
  to {
    transform: rotate(360deg);
  }
}

@media (prefers-reduced-motion: reduce) {
  .describe-swap-enter-active,
  .describe-swap-leave-active {
    transition: none;
  }

  .describe__icon[data-busy] {
    animation: none;
  }
}
</style>
