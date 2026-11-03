import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";

type Registry = typeof import("./container-registry");

describe("container registry", () => {
  let registry: Registry;
  let warn: ReturnType<typeof vi.spyOn>;
  const store = {};

  beforeEach(async () => {
    vi.resetModules();
    registry = await import("./container-registry");
    warn = vi.spyOn(console, "warn").mockImplementation(() => {});
  });

  afterEach(() => {
    warn.mockRestore();
  });

  it("does not warn for a single mounted container", () => {
    registry.registerContainer(store, undefined);
    registry.registerContainer(store, "side");
    expect(warn).not.toHaveBeenCalled();
  });

  it("warns once when the same id is registered twice", () => {
    registry.registerContainer(store, "side");
    registry.registerContainer(store, "side");
    registry.registerContainer(store, "side");

    expect(warn).toHaveBeenCalledTimes(1);
    expect(warn.mock.calls[0]![0]).toMatch(/Multiple <ToastContainer>.*"side"/);
  });

  it("warns once for a duplicate default container", () => {
    registry.registerContainer(store, undefined);
    registry.registerContainer(store, undefined);

    expect(warn).toHaveBeenCalledTimes(1);
    expect(warn.mock.calls[0]![0]).toMatch(/the default container/);
  });

  it("unregister decrements the count so a remount does not re-warn", () => {
    registry.registerContainer(store, "side");
    registry.unregisterContainer(store, "side");
    registry.registerContainer(store, "side");

    expect(warn).not.toHaveBeenCalled();
  });

  it("warns once per orphan containerId", () => {
    registry.warnUnmountedTargets(store, [
      { containerId: "ghost" },
      { containerId: "ghost" },
      { containerId: "other" },
    ]);
    registry.warnUnmountedTargets(store, [{ containerId: "ghost" }]);

    expect(warn).toHaveBeenCalledTimes(2);
    expect(warn.mock.calls[0]![0]).toMatch(/containerId "ghost"/);
    expect(warn.mock.calls[1]![0]).toMatch(/containerId "other"/);
  });

  it("warns once for an orphan default-container toast", () => {
    registry.warnUnmountedTargets(store, [{}, {}]);

    expect(warn).toHaveBeenCalledTimes(1);
    expect(warn.mock.calls[0]![0]).toMatch(/no <ToastContainer> without an id/);
  });

  it("does not warn for toasts whose target container is mounted", () => {
    registry.registerContainer(store, undefined);
    registry.registerContainer(store, "side");

    registry.warnUnmountedTargets(store, [{}, { containerId: "side" }]);

    expect(warn).not.toHaveBeenCalled();
  });

  it("tracks containers per store", () => {
    const scopedStore = {};
    registry.registerContainer(store, undefined);
    registry.registerContainer(scopedStore, undefined);

    expect(warn).not.toHaveBeenCalled();

    registry.registerContainer(store, "side");
    registry.warnUnmountedTargets(scopedStore, [{ containerId: "side" }]);

    expect(warn).toHaveBeenCalledTimes(1);
    expect(warn.mock.calls[0]![0]).toMatch(/containerId "side"/);
  });

  it("warns for a target that was mounted and then unmounted", () => {
    registry.registerContainer(store, "side");
    registry.unregisterContainer(store, "side");

    registry.warnUnmountedTargets(store, [{ containerId: "side" }]);

    expect(warn).toHaveBeenCalledTimes(1);
  });
});
