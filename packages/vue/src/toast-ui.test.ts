import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";
import { shallowRef } from "vue";
import { createToastStore } from "toastflow-core";
import type {
  ToastButton,
  ToastInstance,
  ToastStandaloneInstance,
  ToastStore,
} from "toastflow-core";
import { useToastUI } from "./toast-ui";

type ToastRefInput = ToastStandaloneInstance | ToastInstance;
type StyleVars = Record<string, string | undefined>;

function setup(
  input: ToastRefInput,
  options: { store?: ToastStore; onDismiss?: (id: string) => void } = {},
) {
  const store = options.store ?? createToastStore({ duration: Infinity });
  const toastRef = shallowRef<ToastRefInput>(input);
  const api = useToastUI({
    toast: toastRef,
    store,
    onDismiss: options.onDismiss,
  });
  return { store, toastRef, api, ui: api.ui };
}

function fakeMouseEvent(): MouseEvent {
  return { stopPropagation: vi.fn() } as unknown as MouseEvent;
}

function rootStyle(api: ReturnType<typeof setup>["api"]): StyleVars {
  return api.ui.value.rootProps.style as StyleVars;
}

describe("useToastUI", () => {
  let warn: ReturnType<typeof vi.spyOn>;

  beforeEach(() => {
    vi.useFakeTimers();
    // useToastUI registers onUnmounted; outside a component Vue only warns.
    warn = vi.spyOn(console, "warn").mockImplementation(() => {});
  });

  afterEach(() => {
    warn.mockRestore();
    vi.useRealTimers();
  });

  describe("resolved toast", () => {
    it("fills defaults from the store config and normalizes unknown types", () => {
      const { api } = setup({ title: "Hi", type: "nope" as never });

      expect(api.toast.value.type).toBe("default");
      expect(api.toast.value.description).toBe("");
      expect(api.toast.value.position).toBe("top-right");
      expect(api.toast.value.pauseOnHover).toBe(true);
      expect(api.toast.value.id).toMatch(/^toast-/);
    });
  });

  describe("a11y", () => {
    it("strips HTML from the title label when supportHtml is enabled", () => {
      const { ui } = setup({
        title: "<b>Hi</b>",
        description: "<i>there</i>  friend",
        supportHtml: true,
      });

      expect(ui.value.a11y.titleLabel).toBe("Hi");
      expect(ui.value.a11y.descriptionLabel).toBe("there friend");
    });

    it("keeps raw text (angle brackets included) when supportHtml is disabled", () => {
      const { ui } = setup({ title: "<b>Hi</b>", supportHtml: false });
      expect(ui.value.a11y.titleLabel).toBe("<b>Hi</b>");
    });

    it("composes toastLabel from title and description", () => {
      const { ui } = setup({ title: "Saved", description: "All good" });
      expect(ui.value.a11y.toastLabel).toBe("Saved. All good");
      expect(ui.value.rootProps["aria-label"]).toBe("Saved. All good");
    });

    it("falls back to '<type> notification' when there is no text", () => {
      const { ui } = setup({ title: "", type: "success" });
      expect(ui.value.a11y.toastLabel).toBe("success notification");
    });

    it("appends the createdAt label when showCreatedAt is enabled", () => {
      const { ui } = setup({
        title: "Ping",
        showCreatedAt: true,
        createdAt: 1_700_000_000_000,
        createdAtFormatter: (value) => `t${value}`,
      });

      expect(ui.value.createdAt.show).toBe(true);
      expect(ui.value.createdAt.formatted).toBe("t1700000000000");
      expect(ui.value.a11y.createdAtLabel).toBe("Sent at t1700000000000");
      expect(ui.value.a11y.toastLabel).toBe("Ping. Sent at t1700000000000");
    });

    it.each([
      ["error", "alert", "assertive"],
      ["warning", "alert", "assertive"],
      ["success", "status", "polite"],
      ["info", "status", "polite"],
      ["default", "status", "polite"],
    ] as const)("%s toast uses role=%s aria-live=%s", (type, role, live) => {
      const { ui } = setup({ title: "x", type });
      expect(ui.value.a11y.role).toBe(role);
      expect(ui.value.a11y.ariaLive).toBe(live);
      expect(ui.value.wrapperProps.role).toBe(role);
      expect(ui.value.wrapperProps["aria-live"]).toBe(live);
    });
  });

  describe("progress", () => {
    it("shows manual progress as a scaled bar, even with an infinite duration", () => {
      const { ui } = setup({
        title: "x",
        progressBar: true,
        duration: Infinity,
        progress: 0.4,
      });
      expect(ui.value.progress.show).toBe(true);
      expect(ui.value.progress.value).toBe(0.4);
      expect(ui.value.progress.barProps.style).toEqual({
        transform: "scaleX(0.4)",
      });
      expect(ui.value.progress.trackProps.class).toContain(
        "tf-toast-progress--manual",
      );
    });

    it("uses the timer bar when progress is null", () => {
      const { ui } = setup({
        title: "x",
        progressBar: true,
        duration: 3000,
        progress: null,
      });
      expect(ui.value.progress.value).toBeNull();
      expect(ui.value.progress.barProps.style).toBeUndefined();
    });

    it("hides the progress bar for an infinite duration", () => {
      const { ui } = setup({
        title: "x",
        progressBar: true,
        duration: Infinity,
      });
      expect(ui.value.progress.show).toBe(false);
      expect(ui.value.styles.progress).toEqual({});
    });

    it("shows the progress bar for a finite duration with the duration CSS var", () => {
      const { ui } = setup({ title: "x", progressBar: true, duration: 3000 });
      expect(ui.value.progress.show).toBe(true);
      expect(ui.value.styles.progress).toEqual({
        "--tf-toast-progress-duration": "3000ms",
      });
      expect(ui.value.progress.trackProps.style).toEqual(
        ui.value.styles.progress,
      );
    });

    it("hides the progress bar when progressBar is false even with a finite duration", () => {
      const { ui } = setup({ title: "x", progressBar: false, duration: 3000 });
      expect(ui.value.progress.show).toBe(false);
    });

    it("reacts to duration changes on the toast ref", () => {
      const { ui, toastRef } = setup({
        title: "x",
        progressBar: true,
        duration: Infinity,
      });
      expect(ui.value.progress.show).toBe(false);

      toastRef.value = { ...toastRef.value, duration: 1000 };
      expect(ui.value.progress.show).toBe(true);
    });
  });

  describe("hover pause", () => {
    function setupLive() {
      const store = createToastStore({ duration: 5000 });
      const id = store.show("Hover me");
      const instance = store.getState().toasts.find((t) => t.id === id)!;
      const pause = vi.spyOn(store, "pause");
      const resume = vi.spyOn(store, "resume");
      const { ui, toastRef } = setup(instance, { store });
      return { store, id, ui, toastRef, pause, resume };
    }

    it("onMouseEnter pauses the store timer and marks the toast hovered", () => {
      const { ui, id, pause } = setupLive();

      ui.value.actions.onMouseEnter();

      expect(pause).toHaveBeenCalledWith(id);
      expect(ui.value.state.isHovered).toBe(true);
      expect(ui.value.classes.root).toContain("tf-toast--paused");
    });

    it("onMouseLeave resumes the store timer", () => {
      const { ui, id, resume } = setupLive();

      ui.value.actions.onMouseEnter();
      ui.value.actions.onMouseLeave();

      expect(resume).toHaveBeenCalledWith(id);
      expect(ui.value.state.isHovered).toBe(false);
    });

    it("still resumes when pauseOnHover is switched off mid-hover", () => {
      const { ui, id, toastRef, pause, resume } = setupLive();

      ui.value.actions.onMouseEnter();
      expect(pause).toHaveBeenCalledWith(id);

      toastRef.value = { ...toastRef.value, pauseOnHover: false };
      ui.value.actions.onMouseLeave();

      expect(resume).toHaveBeenCalledWith(id);
      expect(ui.value.state.isHovered).toBe(false);
    });

    it("does not pause when pauseOnHover is false", () => {
      const { ui, toastRef, pause, resume } = setupLive();
      toastRef.value = { ...toastRef.value, pauseOnHover: false };

      ui.value.actions.onMouseEnter();
      ui.value.actions.onMouseLeave();

      expect(pause).not.toHaveBeenCalled();
      expect(resume).not.toHaveBeenCalled();
    });

    it("does not pause a toast without a finite duration", () => {
      const { ui, store } = setup({ title: "x", duration: Infinity });
      const pause = vi.spyOn(store, "pause");

      ui.value.actions.onMouseEnter();

      expect(pause).not.toHaveBeenCalled();
      expect(ui.value.state.isHovered).toBe(false);
    });
  });

  describe("dismiss and click", () => {
    it("actions.dismiss calls store.dismiss with the toast id", () => {
      const { ui, store } = setup({ id: "t1", title: "x" });
      const dismiss = vi.spyOn(store, "dismiss");

      ui.value.actions.dismiss();

      expect(dismiss).toHaveBeenCalledWith("t1");
    });

    it("prefers the onDismiss callback over store.dismiss", () => {
      const onDismiss = vi.fn();
      const { ui, store } = setup({ id: "t1", title: "x" }, { onDismiss });
      const dismiss = vi.spyOn(store, "dismiss");

      ui.value.actions.onCloseClick();

      expect(onDismiss).toHaveBeenCalledWith("t1");
      expect(dismiss).not.toHaveBeenCalled();
    });

    it("onClick invokes the toast onClick with a ToastContext and dismisses on closeOnClick", () => {
      const onClick = vi.fn();
      const { ui, store } = setup({
        id: "t1",
        title: "Hi",
        type: "info",
        containerId: "side",
        onClick,
        closeOnClick: true,
      });
      const dismiss = vi.spyOn(store, "dismiss");
      const event = fakeMouseEvent();

      ui.value.actions.onClick(event);

      expect(onClick).toHaveBeenCalledTimes(1);
      const [context, receivedEvent] = onClick.mock.calls[0]!;
      expect(receivedEvent).toBe(event);
      expect(context).toMatchObject({
        id: "t1",
        title: "Hi",
        type: "info",
        containerId: "side",
        position: "top-right",
      });
      expect(dismiss).toHaveBeenCalledWith("t1");
    });

    it("Escape keydown on the root dismisses and stops propagation", () => {
      const { ui, store } = setup({ id: "t1", title: "x" });
      const dismiss = vi.spyOn(store, "dismiss");
      const stopPropagation = vi.fn();
      const onKeydown = ui.value.rootProps.onKeydown as (
        event: KeyboardEvent,
      ) => void;

      onKeydown({ key: "Enter", stopPropagation } as unknown as KeyboardEvent);
      expect(dismiss).not.toHaveBeenCalled();

      onKeydown({ key: "Escape", stopPropagation } as unknown as KeyboardEvent);
      expect(stopPropagation).toHaveBeenCalledTimes(1);
      expect(dismiss).toHaveBeenCalledWith("t1");
    });
  });

  describe("buttons", () => {
    it("getButtonProps onClick calls button.onClick with a ToastContext and stops propagation", () => {
      const onClick = vi.fn();
      const button: ToastButton = { label: "Undo", className: "undo", onClick };
      const { ui, store } = setup({
        id: "t1",
        title: "Deleted",
        buttons: { buttons: [button] },
      });
      const dismiss = vi.spyOn(store, "dismiss");
      const props = ui.value.getButtonProps(button);
      const event = fakeMouseEvent();

      (props.onClick as (event: MouseEvent) => void)(event);

      expect(event.stopPropagation).toHaveBeenCalledTimes(1);
      expect(onClick).toHaveBeenCalledTimes(1);
      expect(onClick.mock.calls[0]![0]).toMatchObject({
        id: "t1",
        title: "Deleted",
      });
      expect(props.class).toBe("tf-toast-button undo");
      expect(dismiss).not.toHaveBeenCalled();
    });

    it("dismisses after onClick when dismissAfterClick is set", () => {
      const calls: string[] = [];
      const button: ToastButton = {
        label: "Ok",
        dismissAfterClick: true,
        onClick: () => calls.push("click"),
      };
      const { ui, store } = setup({ id: "t1", title: "x" });
      vi.spyOn(store, "dismiss").mockImplementation(() => {
        calls.push("dismiss");
      });

      ui.value.actions.onButtonClick(button, fakeMouseEvent());

      expect(calls).toEqual(["click", "dismiss"]);
    });

    it("dismisses before onClick when dismissOnClick is set", () => {
      const calls: string[] = [];
      const button: ToastButton = {
        label: "Ok",
        dismissOnClick: true,
        onClick: () => calls.push("click"),
      };
      const { ui, store } = setup({ id: "t1", title: "x" });
      vi.spyOn(store, "dismiss").mockImplementation(() => {
        calls.push("dismiss");
      });

      ui.value.actions.onButtonClick(button, fakeMouseEvent());

      expect(calls).toEqual(["dismiss", "click"]);
    });

    it("dismisses only once when dismissOnClick and dismissAfterClick are both set", () => {
      const onDismiss = vi.fn();
      const button: ToastButton = {
        label: "Ok",
        dismissOnClick: true,
        dismissAfterClick: true,
      };
      const { ui } = setup({ id: "t1", title: "x" }, { onDismiss });

      ui.value.actions.onButtonClick(button, fakeMouseEvent());

      expect(onDismiss).toHaveBeenCalledTimes(1);
    });

    it("still dismisses with dismissOnClick when the button onClick throws", () => {
      const onDismiss = vi.fn();
      const button: ToastButton = {
        label: "Ok",
        dismissOnClick: true,
        onClick: () => {
          throw new Error("click");
        },
      };
      const { ui } = setup({ id: "t1", title: "x" }, { onDismiss });

      expect(() =>
        ui.value.actions.onButtonClick(button, fakeMouseEvent()),
      ).toThrow("click");
      expect(onDismiss).toHaveBeenCalledTimes(1);
    });

    it("reports no buttons when every button is filtered out", () => {
      const { ui } = setup({
        id: "t1",
        title: "x",
        buttons: { buttons: [] },
      });

      expect(ui.value.buttons.has).toBe(false);
      expect(ui.value.layout.showMetaRight).toBe(false);
    });

    it("passes html buttons through the sanitizer", () => {
      const { ui } = setup({
        title: "x",
        sanitizer: (html) => html.replace(/<script>.*<\/script>/, ""),
        buttons: {
          buttons: [
            { html: "<b>Go</b><script>x()</script>" },
            { label: "Plain" },
          ],
        },
      });

      expect(ui.value.buttons.items[0]!.html).toBe("<b>Go</b>");
      expect(ui.value.buttons.items[1]).toEqual({ label: "Plain" });
    });

    it("drops html button content when the sanitizer throws", () => {
      const error = vi.spyOn(console, "error").mockImplementation(() => {});
      const { ui } = setup({
        title: "x",
        sanitizer: () => {
          throw new Error("nope");
        },
        buttons: { buttons: [{ html: "<b>Go</b>" }] },
      });

      expect(ui.value.buttons.items[0]!.html).toBe("");
      expect(error).toHaveBeenCalledTimes(1);
      error.mockRestore();
    });

    it("derives placement and layout flags from the buttons config", () => {
      const { ui } = setup({
        title: "x",
        buttons: {
          layout: "column",
          alignment: "top-left",
          buttons: [{ label: "A" }],
        },
      });

      expect(ui.value.buttons.has).toBe(true);
      expect(ui.value.buttons.placement).toBe("top");
      expect(ui.value.layout.showMetaTop).toBe(true);
      expect(ui.value.layout.hasOutsideButtons).toBe(true);
      expect(ui.value.classes.buttons).toEqual([
        "tf-toast-actions",
        "tf-toast-actions--start",
        undefined,
      ]);
    });
  });

  describe("icon", () => {
    it("uses the type icon by default", () => {
      const { ui } = setup({ title: "x", type: "success" });
      expect(ui.value.icon.html).toBeNull();
      expect(ui.value.icon.component).toBeTruthy();
    });

    it("renders a string icon as markup", () => {
      const { ui } = setup({ title: "x", type: "success", icon: "🎄" });
      expect(ui.value.icon.html).toBe("🎄");
    });

    it("renders a component icon and drops the loading spin", () => {
      const Star = { name: "Star", render: () => null };
      const { ui } = setup({ title: "x", type: "loading", icon: Star });
      expect(ui.value.icon.html).toBeNull();
      expect(ui.value.icon.component).toBe(Star);
      expect(ui.value.icon.componentProps.class).not.toContain(
        "tf-toast-icon-spin",
      );
    });

    it("passes a string icon through the sanitizer", () => {
      const { ui } = setup({
        title: "x",
        icon: "<svg></svg><script>x</script>",
        sanitizer: (html) => html.replace("<script>x</script>", ""),
      });
      expect(ui.value.icon.html).toBe("<svg></svg>");
    });

    it("passes a component button label through", () => {
      const Star = { name: "Star", render: () => null };
      const { api } = setup({
        title: "x",
        buttons: { buttons: [{ label: Star, ariaLabel: "Star" }] },
      });
      expect(api.buttons.value[0]).toMatchObject({ label: Star });
    });

    it("still respects showIcon: false", () => {
      const { ui } = setup({ title: "x", icon: "🎄", showIcon: false });
      expect(ui.value.icon.show).toBe(false);
    });
  });

  describe("css overrides", () => {
    it("accentColor sets all accent-derived variables", () => {
      const { api } = setup({ title: "x", css: { accentColor: "red" } });
      const style = rootStyle(api);

      expect(style["--tf-toast-accent-color"]).toBe("red");
      expect(style["--tf-toast-color"]).toBe("red");
      expect(style["--tf-toast-title-color"]).toBe("red");
      expect(style["--tf-toast-description-color"]).toBe("red");
      expect(style["--tf-toast-progress-bar-bg"]).toBe("red");
    });

    it("maps CSS_VAR_MAP keys to --tf-toast-* variables", () => {
      const { api } = setup({
        title: "x",
        css: {
          bg: "#000",
          bgImage: "linear-gradient(red, blue)",
          padding: "4px",
          closeSize: "20px",
          iconColor: "hotpink",
          createdAtBorderColor: "gray",
        },
      });
      const style = rootStyle(api);

      expect(style["--tf-toast-bg"]).toBe("#000");
      expect(style["--tf-toast-bg-image"]).toBe("linear-gradient(red, blue)");
      expect(style["--tf-toast-padding"]).toBe("4px");
      expect(style["--tf-toast-close-size"]).toBe("20px");
      expect(style["--tf-toast-icon-color"]).toBe("hotpink");
      expect(style["--tf-toast-created-at-border-color"]).toBe("gray");
    });

    it("turns numeric css lengths into pixels but keeps unitless keys", () => {
      const { api } = setup({
        title: "x",
        css: {
          borderRadius: 16,
          padding: "1rem",
          titleFontWeight: 700,
          titleLineHeight: 1.3,
        },
        buttons: { gap: 6, buttons: [] },
      });
      const style = rootStyle(api);

      expect(style["--tf-toast-border-radius"]).toBe("16px");
      expect(style["--tf-toast-padding"]).toBe("1rem");
      expect(style["--tf-toast-title-font-weight"]).toBe("700");
      expect(style["--tf-toast-title-line-height"]).toBe("1.3");
      expect(style["--tf-toast-buttons-gap"]).toBe("6px");
    });

    it("color cascades to title/description unless overridden explicitly", () => {
      const { api } = setup({
        title: "x",
        css: { color: "blue", titleColor: "green" },
      });
      const style = rootStyle(api);

      expect(style["--tf-toast-color"]).toBe("blue");
      expect(style["--tf-toast-title-color"]).toBe("green");
      expect(style["--tf-toast-description-color"]).toBe("blue");
    });

    it("explicit keys override the accentColor shorthand", () => {
      const { api } = setup({
        title: "x",
        css: { accentColor: "red", titleColor: "green" },
      });
      const style = rootStyle(api);

      expect(style["--tf-toast-accent-color"]).toBe("red");
      expect(style["--tf-toast-title-color"]).toBe("green");
    });

    it("includes button gap variables and omits unset ones", () => {
      const { api } = setup({
        title: "x",
        buttons: { gap: "2px", buttons: [{ label: "A" }] },
      });
      const style = rootStyle(api);

      expect(style["--tf-toast-buttons-gap"]).toBe("2px");
      expect("--tf-toast-buttons-content-gap" in style).toBe(false);
    });

    it("uses a custom theme as the accent class", () => {
      const { ui } = setup({ title: "x", type: "success", theme: "brand" });
      expect(ui.value.classes.accent).toBe("tf-toast-accent--brand");
      expect(ui.value.classes.root).toContain("tf-toast-accent--brand");
    });
  });
});
