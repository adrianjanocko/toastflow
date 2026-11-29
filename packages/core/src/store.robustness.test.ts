import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";
import { createToastStore } from "./store";
import type { ToastEvent } from "./types";

// Failure modes caused by user input or user callbacks. None of these may
// leave the store in a corrupted or stuck state.

describe("store robustness", () => {
  let consoleError: ReturnType<typeof vi.spyOn>;

  beforeEach(() => {
    vi.useFakeTimers();
    consoleError = vi.spyOn(console, "error").mockImplementation(() => {});
  });

  afterEach(() => {
    consoleError.mockRestore();
    vi.useRealTimers();
  });

  describe("throwing callbacks", () => {
    it("still shows and schedules a toast whose onMount throws", () => {
      const store = createToastStore({ duration: 1000 });
      store.show({
        type: "info",
        title: "Hi",
        onMount() {
          throw new Error("mount");
        },
      });

      expect(store.getState().toasts).toHaveLength(1);
      vi.advanceTimersByTime(1000);
      expect(store.getState().toasts[0]!.phase).toBe("leaving");
      expect(consoleError).toHaveBeenCalled();
    });

    it("still dismisses and removes a toast whose onClose and onUnmount throw", () => {
      const store = createToastStore({ duration: Infinity });
      const id = store.show({
        type: "info",
        title: "Hi",
        onClose() {
          throw new Error("close");
        },
        onUnmount() {
          throw new Error("unmount");
        },
      });

      store.dismiss(id);
      expect(store.getState().toasts[0]!.phase).toBe("leaving");
      vi.runAllTimers();
      expect(store.getState().toasts).toHaveLength(0);
    });

    it("finishes dismissAll even when an onClose throws", () => {
      const store = createToastStore({ duration: Infinity });
      for (let i = 0; i < 3; i++) {
        store.show({
          type: "info",
          title: `T${i}`,
          onClose() {
            throw new Error("close");
          },
        });
      }

      store.dismissAll();
      vi.runAllTimers();
      expect(store.getState().toasts).toHaveLength(0);
    });

    it("notifies every state listener even if one throws", () => {
      const store = createToastStore();
      const after = vi.fn();
      store.subscribe(() => {
        throw new Error("listener");
      });
      store.subscribe(after);
      after.mockClear();

      store.show("Hi");
      expect(after).toHaveBeenCalledTimes(1);
    });

    it("delivers events to every event listener even if one throws", () => {
      const store = createToastStore();
      const events: ToastEvent[] = [];
      store.subscribeEvents(() => {
        throw new Error("listener");
      });
      store.subscribeEvents((event) => events.push(event));

      const id = store.show("Hi");
      store.update(id, { title: "Changed" });
      expect(events.some((event) => event.kind === "update")).toBe(true);
    });
  });

  describe("loading resolvers", () => {
    it("falls back to the error state when the success resolver throws", async () => {
      const store = createToastStore({ duration: Infinity });
      const resolverError = new Error("resolver");

      const result = store.loading(Promise.resolve("ok"), {
        loading: { title: "Loading" },
        success: () => {
          throw resolverError;
        },
        error: (error) => ({ title: `Failed: ${(error as Error).message}` }),
      });

      await expect(result).rejects.toBe(resolverError);
      const toast = store.getState().toasts[0]!;
      expect(toast.type).toBe("error");
      expect(toast.title).toBe("Failed: resolver");
    });

    it("falls back to the error state when the success content is empty", async () => {
      const store = createToastStore({ duration: Infinity });

      const result = store.loading(Promise.resolve("ok"), {
        loading: { title: "Loading" },
        success: { title: "  " },
        error: { title: "Failed" },
      });

      await expect(result).rejects.toThrow(/non-empty title or description/);
      expect(store.getState().toasts[0]!.type).toBe("error");
    });

    it("dismisses the loading toast when the error resolver throws too", async () => {
      const store = createToastStore({ duration: Infinity });
      const taskError = new Error("task");

      const result = store.loading(Promise.reject(taskError), {
        loading: { title: "Loading" },
        success: { title: "Done" },
        error: () => {
          throw new Error("error resolver");
        },
      });

      await expect(result).rejects.toBe(taskError);
      const toast = store.getState().toasts[0];
      expect(toast === undefined || toast.phase === "leaving").toBe(true);
      vi.runAllTimers();
      expect(store.getState().toasts).toHaveLength(0);
    });

    it("dismisses the loading toast when both resolvers fail after success", async () => {
      const store = createToastStore({ duration: Infinity });

      const result = store.loading(Promise.resolve("ok"), {
        loading: { title: "Loading" },
        success: () => {
          throw new Error("success resolver");
        },
        error: () => {
          throw new Error("error resolver");
        },
      });

      await expect(result).rejects.toThrow("success resolver");
      vi.runAllTimers();
      expect(store.getState().toasts).toHaveLength(0);
    });
  });

  describe("timer bounds", () => {
    it("does not dismiss immediately when duration exceeds the setTimeout limit", () => {
      const store = createToastStore();
      store.show({ type: "info", title: "Long", duration: 3_000_000_000 });

      vi.advanceTimersByTime(10_000);
      expect(store.getState().toasts[0]!.phase).toBe("enter");
    });

    it("does not dismiss immediately when resuming a huge remaining time", () => {
      const store = createToastStore();
      const id = store.show({
        type: "info",
        title: "Long",
        duration: 3_000_000_000,
      });

      store.pause(id);
      store.resume(id);
      vi.advanceTimersByTime(10_000);
      expect(store.getState().toasts[0]!.phase).toBe("enter");
    });
  });

  describe("maxVisible normalization", () => {
    it("treats a non-finite maxVisible as the default instead of always full", () => {
      const store = createToastStore({ queue: true, maxVisible: Number.NaN });
      store.show("One");
      store.show("Two");

      expect(store.getState().toasts).toHaveLength(2);
      expect(store.getState().queue).toHaveLength(0);
    });

    it("treats a negative maxVisible as unlimited", () => {
      const store = createToastStore({ maxVisible: -3 });
      for (let i = 0; i < 8; i++) {
        store.show(`T${i}`);
      }
      expect(store.getState().toasts).toHaveLength(8);
    });

    it("floors a fractional maxVisible", () => {
      const store = createToastStore({ maxVisible: 2.7 });
      for (let i = 0; i < 4; i++) {
        store.show(`T${i}`);
      }
      const visible = store
        .getState()
        .toasts.filter((t) => t.phase !== "leaving");
      expect(visible).toHaveLength(2);
    });

    it("normalizes a per-toast maxVisible override", () => {
      const store = createToastStore({ queue: true });
      store.show({ type: "info", title: "A", maxVisible: Number.NaN });
      store.show({ type: "info", title: "B", maxVisible: Number.NaN });

      expect(store.getState().queue).toHaveLength(0);
    });
  });

  describe("mount lifecycle across queue moves", () => {
    function setup() {
      const calls = { mount: 0, unmount: 0 };
      const store = createToastStore({
        duration: Infinity,
        maxVisible: 1,
        queue: true,
      });
      const hooks = {
        onMount: () => {
          calls.mount++;
        },
        onUnmount: () => {
          calls.unmount++;
        },
      };
      store.show({ type: "info", title: "Occupant", position: "top-left" });
      const id = store.show({ type: "info", title: "Mover", ...hooks });
      store.update(id, { position: "top-left" });
      return { store, id, calls };
    }

    it("parks a moved toast in the queue without re-running onMount", () => {
      const { store, id, calls } = setup();
      expect(store.getState().queue.map((t) => t.id)).toEqual([id]);

      store.dismiss(store.getState().toasts[0]!.id);
      expect(store.getState().toasts.some((t) => t.id === id)).toBe(true);
      expect(calls.mount).toBe(1);
    });

    it("runs onUnmount when a parked toast is dismissed from the queue", () => {
      const { store, id, calls } = setup();
      store.dismiss(id);
      expect(calls).toEqual({ mount: 1, unmount: 1 });
    });

    it("runs onUnmount when dismissAll clears a parked toast", () => {
      const { store, calls } = setup();
      store.dismissAll();
      vi.runAllTimers();
      expect(calls).toEqual({ mount: 1, unmount: 1 });
    });
  });
});

describe("onError store option", () => {
  beforeEach(() => {
    vi.useFakeTimers();
  });

  afterEach(() => {
    vi.useRealTimers();
  });

  it("routes caught callback errors to onError instead of the console", () => {
    const consoleError = vi
      .spyOn(console, "error")
      .mockImplementation(() => {});
    const onError = vi.fn();
    const store = createToastStore({ duration: Infinity }, { onError });
    const failure = new Error("close");

    const id = store.show({
      type: "info",
      title: "Hi",
      onClose() {
        throw failure;
      },
    });
    store.dismiss(id);

    expect(onError).toHaveBeenCalledWith(failure, { source: "onClose" });
    expect(consoleError).not.toHaveBeenCalled();
    consoleError.mockRestore();
  });

  it("labels listener and loading errors with their source", async () => {
    const onError = vi.fn();
    const store = createToastStore({ duration: Infinity }, { onError });
    store.subscribe(() => {
      throw new Error("state");
    });
    store.subscribeEvents(() => {
      throw new Error("event");
    });

    const id = store.show("Hi");
    store.update(id, { title: "Changed" });
    await store
      .loading(Promise.reject(new Error("task")), {
        loading: { title: "Loading" },
        success: { title: "Done" },
        error: () => {
          throw new Error("resolver");
        },
      })
      .catch(() => {});

    const sources = onError.mock.calls.map((call) => call[1].source);
    expect(sources).toContain("subscribe");
    expect(sources).toContain("subscribeEvents");
    expect(sources).toContain("loading");
  });

  it("survives an onError handler that throws", () => {
    const store = createToastStore(
      { duration: Infinity },
      {
        onError() {
          throw new Error("handler");
        },
      },
    );
    const id = store.show({
      type: "info",
      title: "Hi",
      onClose() {
        throw new Error("close");
      },
    });

    expect(() => store.dismiss(id)).not.toThrow();
    vi.runAllTimers();
    expect(store.getState().toasts).toHaveLength(0);
  });
});

describe("numeric lengths", () => {
  it("turns numbers into pixels for offset, gap, width and button gaps", () => {
    const store = createToastStore({ offset: 24, gap: 6, width: 360 });
    expect(store.getConfig()).toMatchObject({
      offset: "24px",
      gap: "6px",
      width: "360px",
    });

    const id = store.show({
      title: "x",
      width: 300,
      buttons: { gap: 4, contentGap: "0.5rem", buttons: [] },
    });
    const toast = store.getState().toasts.find((t) => t.id === id)!;
    expect(toast.width).toBe("300px");
    expect(toast.buttons).toMatchObject({ gap: "4px", contentGap: "0.5rem" });

    store.update(id, { width: 420 });
    expect(store.getState().toasts.find((t) => t.id === id)!.width).toBe(
      "420px",
    );
  });

  it("keeps string lengths as they are", () => {
    const store = createToastStore({ width: "20rem" });
    expect(store.getConfig().width).toBe("20rem");
  });
});
