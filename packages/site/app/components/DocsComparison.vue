<script setup lang="ts">
// y = yes, p = partial, n = no or not documented. Checked against each
// library's docs in November 2026.
type Support = "y" | "p" | "n";
type Cell = Support | [Support, string];

const LIBRARIES = [
  "Toastflow",
  "vue-sonner",
  "Notivue",
  "vue3-toastify",
  "Nuxt UI",
] as const;

const ROWS: { feature: string; cells: Cell[] }[] = [
  {
    feature: "Global state and events",
    cells: ["y", "n", "n", "n", "n"],
  },
  {
    feature: "Framework-agnostic core",
    cells: ["y", "n", "n", "n", "n"],
  },
  {
    feature: "Queue over the limit",
    cells: ["y", "n", "y", "y", ["n", "Oldest toast is removed"]],
  },
  {
    feature: "Multiple containers",
    cells: ["y", "n", "n", "y", "n"],
  },
  {
    feature: "Update any toast by id",
    cells: ["y", "n", ["p", "Promise toasts only"], "y", "y"],
  },
  {
    feature: "Duplicate prevention",
    cells: ["y", "n", "y", ["p", "Manual, via toastId"], "y"],
  },
  {
    feature: "Action buttons",
    cells: ["y", "y", ["p", "Build your own"], "n", "y"],
  },
  {
    feature: "Swipe to dismiss",
    cells: ["y", "y", "y", "n", ["p", "Swipe events only"]],
  },
  {
    feature: "Pause on hover",
    cells: ["y", "n", "y", "y", ["p", "Stacked mode only"]],
  },
  { feature: "Progress bar", cells: ["y", "n", "y", "y", "y"] },
  {
    feature: "Progress you set (0–100%)",
    cells: ["y", "n", "n", ["y", "progress + toast.done"], "n"],
  },
  {
    feature: "Headless rendering",
    cells: [
      "y",
      "y",
      "y",
      ["p", "Custom component, no unstyled mode"],
      ["p", "Slots"],
    ],
  },
  { feature: "Loading → success / error", cells: ["y", "y", "y", "y", "y"] },
  {
    feature: "Nuxt module",
    cells: ["y", "y", "y", ["p", "Plugin guide"], ["y", "Built in"]],
  },
  {
    feature: "Works without a UI kit",
    cells: ["y", "y", "y", "y", ["n", "Needs Nuxt UI"]],
  },
];

const ICONS: Record<Support, string> = {
  y: "i-tabler-circle-check-filled",
  p: "i-tabler-circle-half-2",
  n: "i-tabler-circle-x-filled",
};

const LABELS: Record<Support, string> = {
  y: "Yes",
  p: "Partial",
  n: "No or not documented",
};

function support(cell: Cell): Support {
  return Array.isArray(cell) ? cell[0] : cell;
}

function note(cell: Cell): string | undefined {
  return Array.isArray(cell) ? cell[1] : undefined;
}

const scores = LIBRARIES.map(
  (_, column) =>
    ROWS.filter((row) => support(row.cells[column]!) === "y").length,
);
</script>

<template>
  <div class="cmp">
    <div class="cmp__scroll">
      <table class="cmp__table">
        <thead>
          <tr>
            <th scope="col" class="cmp__feature">Feature</th>
            <th
              v-for="(name, column) in LIBRARIES"
              :key="name"
              scope="col"
              :class="{ cmp__us: column === 0 }"
            >
              <span v-if="column === 0" class="cmp__brand">
                <img
                  src="/logo-light.svg"
                  alt=""
                  class="cmp__logo dark:hidden"
                />
                <img
                  src="/logo-dark.svg"
                  alt=""
                  class="cmp__logo hidden dark:block"
                />
                {{ name }}
              </span>
              <template v-else>{{ name }}</template>
            </th>
          </tr>
        </thead>
        <tbody>
          <tr v-for="row in ROWS" :key="row.feature">
            <th scope="row" class="cmp__feature">{{ row.feature }}</th>
            <td
              v-for="(cell, column) in row.cells"
              :key="column"
              :class="[
                `cmp__cell--${support(cell)}`,
                { cmp__us: column === 0 },
              ]"
              :title="note(cell) ?? LABELS[support(cell)]"
            >
              <UIcon :name="ICONS[support(cell)]" class="cmp__icon" />
              <span class="sr-only">
                {{ LABELS[support(cell)]
                }}{{ note(cell) ? `: ${note(cell)}` : "" }}
              </span>
              <span v-if="note(cell)" class="cmp__note" aria-hidden="true">
                {{ note(cell) }}
              </span>
            </td>
          </tr>
        </tbody>
        <tfoot>
          <tr>
            <th scope="row" class="cmp__feature">Full support</th>
            <td
              v-for="(score, column) in scores"
              :key="column"
              :class="{ cmp__us: column === 0 }"
            >
              <strong>{{ score }}</strong>/{{ ROWS.length }}
            </td>
          </tr>
        </tfoot>
      </table>
    </div>
    <p class="cmp__legend">
      <span><UIcon :name="ICONS.y" class="cmp__icon cmp__cell--y" /> Yes</span>
      <span
        ><UIcon :name="ICONS.p" class="cmp__icon cmp__cell--p" /> Partial</span
      >
      <span>
        <UIcon :name="ICONS.n" class="cmp__icon cmp__cell--n" /> No or not
        documented
      </span>
    </p>
  </div>
</template>

<style>
.cmp {
  margin: 1.5rem 0;
}

.cmp__scroll {
  overflow-x: auto;
  border: 1px solid var(--site-line);
  border-radius: var(--site-radius-lg);
  background: var(--site-raised);
}

.cmp__table {
  width: 100%;
  min-width: 640px;
  margin: 0 !important;
  border-collapse: collapse;
  font-size: 0.875rem;
}

.cmp__table th,
.cmp__table td {
  padding: 0.625rem 0.75rem;
  border: 0;
  border-bottom: 1px solid var(--site-line);
  text-align: center;
  vertical-align: middle;
}

.cmp__table tbody tr:last-child > * {
  border-bottom: 0;
}

.cmp__table thead th {
  font-weight: 600;
  color: var(--site-muted);
  white-space: nowrap;
}

.cmp__table .cmp__feature {
  text-align: left;
  font-weight: 500;
  color: var(--site-text);
}

.cmp__table thead .cmp__feature {
  color: var(--site-muted);
}

/* Toastflow column: tinted, framed in blue. */
.cmp__table .cmp__us {
  background: color-mix(in srgb, var(--site-blue) 7%, transparent);
  border-inline: 1px solid color-mix(in srgb, var(--site-blue) 35%, transparent);
}

.cmp__table thead .cmp__us {
  color: var(--site-text);
}

.cmp__brand {
  display: inline-flex;
  align-items: center;
  gap: 0.375rem;
  font-weight: 800;
}

.cmp__logo {
  width: auto;
  height: 0.875rem;
}

.cmp__icon {
  display: inline-block;
  width: 1.125rem;
  height: 1.125rem;
  vertical-align: middle;
}

.cmp__cell--y {
  color: var(--site-green);
}

.cmp__cell--p {
  color: #d97706;
}

.cmp__cell--n {
  color: #dc2626;
}

.dark .cmp__cell--n {
  color: #f87171;
}

.cmp__note {
  display: block;
  margin-top: 0.125rem;
  font-size: 0.6875rem;
  line-height: 1.3;
  color: var(--site-muted);
}

.cmp__table tfoot th,
.cmp__table tfoot td {
  border-top: 1px solid var(--site-line-strong);
  border-bottom: 0;
  color: var(--site-muted);
  font-variant-numeric: tabular-nums;
}

.cmp__table tfoot strong {
  color: var(--site-text);
  font-size: 1rem;
}

.cmp__table tfoot .cmp__us strong {
  color: var(--site-blue);
}

.cmp__legend {
  display: flex;
  flex-wrap: wrap;
  gap: 1rem;
  margin-top: 0.625rem !important;
  font-size: 0.75rem;
  color: var(--site-muted);
}

.cmp__legend span {
  display: inline-flex;
  align-items: center;
  gap: 0.25rem;
}

.cmp__legend .cmp__icon {
  width: 0.875rem;
  height: 0.875rem;
}
</style>
