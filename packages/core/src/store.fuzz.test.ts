import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";
import { createToastStore } from "./store";
import type {
  ToastId,
  ToastInstance,
  ToastOrder,
  ToastPosition,
  ToastStore,
  ToastType,
} from "./types";

// Randomized sequences of store operations, checked against lifecycle
// invariants after every step. Seeded, so any failure is reproducible:
// the assertion message names the seed and step.

const RUNS = 250;
const STEPS = 90;

function mulberry32(seed: number): () => number {
  let a = seed;
  return function () {
    a |= 0;
    a = (a + 0x6d2b79f5) | 0;
    let t = Math.imul(a ^ (a >>> 15), 1 | a);
    t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}

const POSITIONS: ToastPosition[] = ["top-right", "bottom-left", "top-center"];
const CONTAINERS: Array<string | undefined> = [undefined, "side"];
const TYPES: ToastType[] = ["default", "success", "error", "info", "warning"];
const TITLES = ["Saved", "Deleted", "Hello"];
const DURATIONS = [Infinity, 400, 1200, 3000];
const ORDERS: ToastOrder[] = ["newest", "oldest"];

interface Lifecycle {
  mount: number;
  close: number;
  unmount: number;
}

interface RunConfig {
  maxVisible: number;
  queue: boolean;
  preventDuplicates: boolean;
  order: ToastOrder;
  pauseStrategy: "resume" | "reset";
}

function scopeOf(t: ToastInstance): string {
  return `${t.position}::${t.containerId ?? ""}`;
}

function isActive(t: ToastInstance): boolean {
  return t.phase !== "leaving" && t.phase !== "clear-all";
}

function runSequence(seed: number): void {
  const rand = mulberry32(seed);
  const pick = <T>(items: readonly T[]): T =>
    items[Math.floor(rand() * items.length)]!;

  const config: RunConfig = {
    maxVisible: pick([0, 1, 2, 3]),
    queue: rand() < 0.5,
    preventDuplicates: rand() < 0.4,
    order: pick(ORDERS),
    pauseStrategy: rand() < 0.5 ? "resume" : "reset",
  };
  const store: ToastStore = createToastStore(config);

  const life = new Map<ToastId, Lifecycle>();
  const known: ToastId[] = [];
  let queuePaused = false;

  function track(id: ToastId): Lifecycle {
    let entry = life.get(id);
    if (!entry) {
      entry = { mount: 0, close: 0, unmount: 0 };
      life.set(id, entry);
    }
    return entry;
  }

  const callbacks = {
    onMount: (ctx: { id: ToastId }) => {
      track(ctx.id).mount++;
    },
    onClose: (ctx: { id: ToastId }) => {
      track(ctx.id).close++;
    },
    onUnmount: (ctx: { id: ToastId }) => {
      track(ctx.id).unmount++;
    },
  };

  function where(step: number, op: string): string {
    return `seed=${seed} step=${step} op=${op} config=${JSON.stringify(config)}`;
  }

  function checkInvariants(step: number, op: string): void {
    const ctx = where(step, op);
    const { toasts, queue } = store.getState();

    const visibleIds = toasts.map((t) => t.id);
    const queuedIds = queue.map((t) => t.id);
    expect(new Set(visibleIds).size, `${ctx}: duplicate visible id`).toBe(
      visibleIds.length,
    );
    expect(new Set(queuedIds).size, `${ctx}: duplicate queued id`).toBe(
      queuedIds.length,
    );
    for (const id of queuedIds) {
      expect(visibleIds.includes(id), `${ctx}: ${id} visible and queued`).toBe(
        false,
      );
    }

    const activeByScope = new Map<string, number>();
    for (const t of toasts) {
      if (isActive(t)) {
        activeByScope.set(scopeOf(t), (activeByScope.get(scopeOf(t)) ?? 0) + 1);
      }
    }

    if (config.maxVisible > 0) {
      for (const [scope, count] of activeByScope) {
        expect(
          count,
          `${ctx}: scope ${scope} exceeds maxVisible`,
        ).toBeLessThanOrEqual(config.maxVisible);
      }
    }

    // With processing running, a toast only waits when its scope is full.
    if (!queuePaused) {
      for (const t of queue) {
        const active = activeByScope.get(scopeOf(t)) ?? 0;
        expect(
          config.maxVisible > 0 && active >= config.maxVisible,
          `${ctx}: ${t.id} queued while ${scopeOf(t)} has room (${active})`,
        ).toBe(true);
      }
    }

    for (const t of toasts) {
      const entry = track(t.id);
      if (isActive(t)) {
        expect(entry.mount, `${ctx}: active ${t.id} not mounted once`).toBe(1);
        expect(entry.close, `${ctx}: active ${t.id} already closed`).toBe(0);
      } else {
        expect(entry.close, `${ctx}: leaving ${t.id} close count`).toBe(1);
      }
    }

    for (const t of queue) {
      const entry = track(t.id);
      // A visible toast moved into a full queued scope is parked mounted.
      expect(
        entry.mount,
        `${ctx}: queued ${t.id} mount count`,
      ).toBeLessThanOrEqual(1);
      expect(entry.close, `${ctx}: queued ${t.id} was closed`).toBe(0);
    }

    const present = new Set([...visibleIds, ...queuedIds]);
    for (const [id, entry] of life) {
      expect(entry.mount, `${ctx}: ${id} mounted twice`).toBeLessThanOrEqual(1);
      expect(entry.close, `${ctx}: ${id} closed twice`).toBeLessThanOrEqual(1);
      expect(
        entry.unmount,
        `${ctx}: ${id} unmounted without mount`,
      ).toBeLessThanOrEqual(entry.mount);
      if (entry.unmount > 0) {
        expect(entry.close, `${ctx}: ${id} unmounted before close`).toBe(1);
      }
      if (!present.has(id) && known.includes(id)) {
        expect(entry.close, `${ctx}: ${id} vanished without onClose`).toBe(1);
      }
    }
  }

  for (let step = 0; step < STEPS; step++) {
    const roll = rand();
    let op: string;

    if (roll < 0.32) {
      op = "show";
      const id = store.show({
        type: pick(TYPES),
        title: pick(TITLES),
        position: pick(POSITIONS),
        containerId: pick(CONTAINERS),
        duration: pick(DURATIONS),
        ...callbacks,
      });
      if (!known.includes(id)) {
        known.push(id);
      }
    } else if (roll < 0.42 && known.length) {
      op = "dismiss";
      store.dismiss(pick(known));
    } else if (roll < 0.47) {
      op = "dismissAll";
      if (rand() < 0.5) {
        store.dismissAll();
      } else {
        store.dismissAll({ containerId: pick(CONTAINERS) });
      }
    } else if (roll < 0.6 && known.length) {
      op = "update";
      const id = pick(known);
      const variant = rand();
      if (variant < 0.4) {
        store.update(id, {
          position: pick(POSITIONS),
          containerId: pick(CONTAINERS),
        });
      } else if (variant < 0.7) {
        store.update(id, { title: pick(TITLES), type: pick(TYPES) });
      } else {
        store.update(id, { duration: pick(DURATIONS) });
      }
    } else if (roll < 0.68 && known.length) {
      op = "pause";
      store.pause(pick(known));
    } else if (roll < 0.76 && known.length) {
      op = "resume";
      store.resume(pick(known));
    } else if (roll < 0.8) {
      op = queuePaused ? "resumeQueue" : "pauseQueue";
      if (queuePaused) {
        store.resumeQueue();
      } else {
        store.pauseQueue();
      }
      queuePaused = !queuePaused;
    } else if (roll < 0.85) {
      op = "loading";
      const fail = rand() < 0.5;
      const delay = pick([0, 300, 900]);
      const result = store.loading(
        new Promise<string>((resolve, reject) => {
          setTimeout(() => {
            if (fail) {
              reject(new Error("fail"));
            } else {
              resolve("ok");
            }
          }, delay);
        }),
        {
          loading: {
            title: "Loading",
            position: pick(POSITIONS),
            ...callbacks,
          },
          success: { title: "Done" },
          error: { title: "Failed" },
        },
      );
      result.catch(() => {});
      if (!known.includes(result.toastId)) {
        known.push(result.toastId);
      }
    } else {
      op = "advance";
      vi.advanceTimersByTime(pick([0, 16, 250, 800, 2000]));
    }

    checkInvariants(step, op);
  }

  // Drain: everything must end up closed and gone.
  if (queuePaused) {
    store.resumeQueue();
    queuePaused = false;
  }
  store.dismissAll();
  vi.runAllTimers();

  const ctx = where(STEPS, "drain");
  expect(store.getState().toasts, `${ctx}: toasts left`).toHaveLength(0);
  expect(store.getState().queue, `${ctx}: queue left`).toHaveLength(0);
  for (const [id, entry] of life) {
    expect(entry.close, `${ctx}: ${id} never closed`).toBe(1);
    expect(entry.unmount, `${ctx}: ${id} mount/unmount mismatch`).toBe(
      entry.mount,
    );
  }
  store.destroy();
}

describe("store fuzz (lifecycle invariants)", () => {
  beforeEach(() => {
    vi.useFakeTimers();
  });

  afterEach(() => {
    vi.useRealTimers();
  });

  const BATCH = 25;
  const batches = Array.from({ length: RUNS / BATCH }, (_, i) => i * BATCH + 1);

  it.each(batches)(
    "holds every invariant for seeds %i..+" + (BATCH - 1),
    (first) => {
      for (let seed = first; seed < first + BATCH; seed++) {
        runSequence(seed);
      }
    },
    30_000,
  );
});
