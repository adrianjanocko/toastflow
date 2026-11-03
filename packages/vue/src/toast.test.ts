import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";
import { createToastStore } from "toastflow-core";
import type { ToastStore, ToastType } from "toastflow-core";
import { getToastStore, setToastStore, toast } from "./toast";

const GLOBAL_STORE_KEY = "__vue_toastflow_store__";
type GlobalWithStore = typeof globalThis & {
  [GLOBAL_STORE_KEY]?: ToastStore;
};

function lastToast(store: ToastStore) {
  const { toasts } = store.getState();
  return toasts[toasts.length - 1]!;
}

describe("toast store registry", () => {
  afterEach(() => {
    delete (globalThis as GlobalWithStore)[GLOBAL_STORE_KEY];
    vi.resetModules();
  });

  it("throws when no store has been set", async () => {
    vi.resetModules();
    const fresh = await import("./toast");
    expect(() => fresh.getToastStore()).toThrow(/Toast store not initialized/);
  });

  it("setToastStore makes the store available via getToastStore and globalThis", () => {
    const store = createToastStore();
    setToastStore(store);

    expect(getToastStore()).toBe(store);
    expect((globalThis as GlobalWithStore)[GLOBAL_STORE_KEY]).toBe(store);
  });

  it("falls back to globalThis.__vue_toastflow_store__ in a fresh module instance", async () => {
    const store = createToastStore();
    (globalThis as GlobalWithStore)[GLOBAL_STORE_KEY] = store;

    vi.resetModules();
    const fresh = await import("./toast");
    expect(fresh.getToastStore()).toBe(store);
  });
});

describe("toast", () => {
  let store: ToastStore;

  beforeEach(() => {
    vi.useFakeTimers();
    store = createToastStore({ duration: Infinity });
    setToastStore(store);
  });

  afterEach(() => {
    store.destroy();
    vi.useRealTimers();
  });

  describe("typed wrappers", () => {
    const typed: Array<Exclude<ToastType, "loading">> = [
      "default",
      "success",
      "error",
      "info",
      "warning",
      "custom",
    ];

    it.each(typed)("toast.%s('title') pins type to %s", (type) => {
      const id = toast[type]("Hello");
      const created = lastToast(store);
      expect(created.id).toBe(id);
      expect(created.type).toBe(type);
      expect(created.title).toBe("Hello");
    });

    it("typed wrapper overrides a type passed in the content object", () => {
      toast.success({ title: "Saved", type: "error" } as never);
      expect(lastToast(store).type).toBe("success");
    });

    it("typed wrapper overrides a type passed in the options object", () => {
      toast.warning("Careful", { type: "info" } as never);
      expect(lastToast(store).type).toBe("warning");
    });

    it("typed wrapper forwards options alongside the pinned type", () => {
      toast.info({ title: "Note" }, { position: "bottom-left" });
      const created = lastToast(store);
      expect(created.type).toBe("info");
      expect(created.position).toBe("bottom-left");
    });

    it("toast.loading delegates to store.loading and exposes toastId", async () => {
      const loading = vi.spyOn(store, "loading");
      const result = toast.loading(Promise.resolve("ok"), {
        loading: { title: "Working" },
        success: { title: "Done" },
        error: { title: "Failed" },
      });
      expect(loading).toHaveBeenCalledTimes(1);
      expect(typeof result.toastId).toBe("string");
      expect(lastToast(store).type).toBe("loading");

      await expect(result).resolves.toBe("ok");
      expect(lastToast(store).type).toBe("success");
    });
  });

  describe("show argument forms", () => {
    it("show({ type, title }) creates a toast of that type", () => {
      toast.show({ type: "error", title: "Boom" });
      const created = lastToast(store);
      expect(created.type).toBe("error");
      expect(created.title).toBe("Boom");
    });

    it("show('title', options) applies options", () => {
      toast.show("Plain", { type: "success", position: "top-center" });
      const created = lastToast(store);
      expect(created.title).toBe("Plain");
      expect(created.type).toBe("success");
      expect(created.position).toBe("top-center");
    });

    it("show({ title }, options) takes type from options", () => {
      toast.show({ title: "Untyped" }, { type: "info" });
      expect(lastToast(store).type).toBe("info");
    });

    it("show({ type, title }, options) lets options override content fields", () => {
      toast.show(
        { type: "warning", title: "First", position: "top-left" },
        { position: "bottom-right" },
      );
      const created = lastToast(store);
      expect(created.type).toBe("warning");
      expect(created.position).toBe("bottom-right");
    });
  });

  describe("delegation", () => {
    it("update forwards id and options to the store", () => {
      const spy = vi.spyOn(store, "update");
      const id = toast.show("Hi");
      toast.update(id, { title: "Updated" });
      expect(spy).toHaveBeenCalledWith(id, { title: "Updated" });
      expect(lastToast(store).title).toBe("Updated");
    });

    it("dismiss forwards the id", () => {
      const spy = vi.spyOn(store, "dismiss");
      const id = toast.show("Hi");
      toast.dismiss(id);
      expect(spy).toHaveBeenCalledWith(id);
    });

    it("dismissAll forwards the container filter", () => {
      const spy = vi.spyOn(store, "dismissAll");
      toast.dismissAll({ containerId: "side" });
      expect(spy).toHaveBeenCalledWith({ containerId: "side" });
    });

    it("pause/resume forward the id", () => {
      const pause = vi.spyOn(store, "pause");
      const resume = vi.spyOn(store, "resume");
      const id = toast.show("Hi");
      toast.pause(id);
      toast.resume(id);
      expect(pause).toHaveBeenCalledWith(id);
      expect(resume).toHaveBeenCalledWith(id);
    });

    it("getState and subscribe delegate to the store", () => {
      const listener = vi.fn();
      const unsubscribe = toast.subscribe(listener);
      expect(listener).toHaveBeenCalledTimes(1);

      toast.show("Hi");
      expect(listener).toHaveBeenCalledTimes(2);
      expect(toast.getState()).toEqual(store.getState());

      unsubscribe();
      toast.show("Again");
      expect(listener).toHaveBeenCalledTimes(2);
    });

    it("getConfig returns the store config", () => {
      expect(toast.getConfig()).toEqual(store.getConfig());
      expect(toast.getConfig().duration).toBe(Infinity);
    });
  });
});
