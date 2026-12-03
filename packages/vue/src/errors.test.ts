import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";
import { shallowRef } from "vue";
import {
  defaultToastErrorHandler,
  reportToastError,
  setToastErrorHandler,
  warnInDev,
} from "./errors";
import { createToastflow } from "./plugin";
import { getToastStore } from "./toast";
import { useToastUI } from "./toast-ui";

describe("error reporting", () => {
  const originalEnv = process.env.NODE_ENV;
  let consoleError: ReturnType<typeof vi.spyOn>;
  let consoleWarn: ReturnType<typeof vi.spyOn>;

  beforeEach(() => {
    consoleError = vi.spyOn(console, "error").mockImplementation(() => {});
    consoleWarn = vi.spyOn(console, "warn").mockImplementation(() => {});
  });

  afterEach(() => {
    process.env.NODE_ENV = originalEnv;
    setToastErrorHandler(defaultToastErrorHandler);
    consoleError.mockRestore();
    consoleWarn.mockRestore();
  });

  it("logs caught errors in development", () => {
    process.env.NODE_ENV = "development";
    defaultToastErrorHandler(new Error("x"), { source: "onClose" });
    expect(consoleError).toHaveBeenCalledTimes(1);
  });

  it("stays silent in production builds", () => {
    process.env.NODE_ENV = "production";
    defaultToastErrorHandler(new Error("x"), { source: "onClose" });
    warnInDev("misconfigured");
    expect(consoleError).not.toHaveBeenCalled();
    expect(consoleWarn).not.toHaveBeenCalled();
  });

  it("passes store errors to the plugin onError option", () => {
    const onError = vi.fn();
    createToastflow({ duration: Infinity }, { onError });
    const store = getToastStore();
    const failure = new Error("mount");

    store.show({
      type: "info",
      title: "Hi",
      onMount() {
        throw failure;
      },
    });

    expect(onError).toHaveBeenCalledWith(failure, { source: "onMount" });
    expect(consoleError).not.toHaveBeenCalled();
  });

  it("routes renderer errors (sanitizer) through the same handler", () => {
    const onError = vi.fn();
    createToastflow({ duration: Infinity }, { onError });
    const store = getToastStore();

    const toast = shallowRef({
      id: "t1",
      title: "<b>x</b>",
      supportHtml: true,
      sanitizer: () => {
        throw new Error("sanitize");
      },
    });
    const { sanitizedTitle } = useToastUI({ toast, store });

    expect(sanitizedTitle.value).toBe("");
    expect(onError.mock.calls[0]![1]).toEqual({ source: "sanitizer" });
  });

  it("never lets a throwing handler escape", () => {
    setToastErrorHandler(() => {
      throw new Error("handler");
    });
    expect(() => reportToastError(new Error("x"), "sanitizer")).not.toThrow();
  });
});
