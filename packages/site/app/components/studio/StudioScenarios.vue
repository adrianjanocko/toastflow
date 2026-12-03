<script setup lang="ts">
import { ref } from "vue";
import { SCENARIOS, type Scenario } from "~/data/scenarios";

const pg = usePlayground();

const active = ref("");

function run(scenario: Scenario) {
  pg.applyScenario(scenario.patch());
  active.value = scenario.id;
  if (scenario.play) {
    scenario.play(pg);
  } else {
    pg.playFlow(scenario.flow);
  }
}
</script>

<template>
  <section class="scenarios" aria-labelledby="scenarios-title">
    <div class="scenarios__head">
      <h2 id="scenarios-title" class="scenarios__title">Scenarios</h2>
      <p class="scenarios__text">
        Real flows in one click. Each one sets up the playground, so the code
        shows how it is built. Reset goes back.
      </p>
    </div>
    <ul class="scenarios__list">
      <li v-for="scenario in SCENARIOS" :key="scenario.id">
        <button
          type="button"
          class="scenarios__item"
          :aria-pressed="active === scenario.id"
          @click="run(scenario)"
        >
          <UIcon :name="scenario.icon" class="scenarios__icon" />
          <span class="scenarios__name">{{ scenario.name }}</span>
          <span class="scenarios__summary">{{ scenario.summary }}</span>
        </button>
      </li>
    </ul>
  </section>
</template>

<style>
.scenarios {
  display: grid;
  gap: 0.75rem;
}

.scenarios__head {
  display: flex;
  flex-wrap: wrap;
  align-items: baseline;
  gap: 0.25rem 0.75rem;
}

.scenarios__title {
  font-size: 1.125rem;
  font-weight: 800;
  letter-spacing: -0.02em;
}

.scenarios__text {
  font-size: 0.875rem;
  color: var(--site-muted);
}

.scenarios__list {
  display: grid;
  grid-template-columns: repeat(auto-fill, minmax(min(10rem, 45%), 1fr));
  gap: 0.5rem;
}

.scenarios__item {
  display: grid;
  width: 100%;
  height: 100%;
  grid-template-columns: auto 1fr;
  align-content: start;
  gap: 0.125rem 0.625rem;
  padding: 0.75rem;
  border: 1px solid var(--site-line);
  border-radius: var(--site-radius);
  background: var(--site-raised);
  text-align: left;
  transition: border-color 120ms ease;
}

.scenarios__item:hover {
  border-color: var(--site-line-strong);
}

.scenarios__item[aria-pressed="true"] {
  border-color: var(--site-text);
}

.scenarios__item:focus-visible {
  outline: 2px solid var(--site-blue);
  outline-offset: 2px;
}

.scenarios__icon {
  grid-row: span 2;
  width: 1.25rem;
  height: 1.25rem;
  flex-shrink: 0;
  margin-top: 0.125rem;
  color: var(--site-muted);
}

.scenarios__name {
  min-width: 0;
  overflow: hidden;
  text-overflow: ellipsis;
  white-space: nowrap;
  font-size: 0.875rem;
  font-weight: 700;
}

.scenarios__summary {
  min-width: 0;
  overflow: hidden;
  font-size: 0.8125rem;
  line-height: 1.35;
  text-overflow: ellipsis;
  white-space: nowrap;
  color: var(--site-muted);
}
</style>
