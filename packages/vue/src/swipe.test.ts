import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";
import { shallowRef } from "vue";
import { createToastStore } from "toastflow-core";
import type { ToastSwipeDirection } from "toastflow-core";
import { resolveSwipeDirections, swipeAxisOf, useToastUI } from "./toast-ui";

const WIDTH = 350;
const HEIGHT = 64;

function setup(swipeDirection?: unknown) {
  const onDismiss = vi.fn();
  const toast = shallowRef({
    id: "t1",
    title: "Swipe me",
    swipeToDismiss: true,
    ...(swipeDirection === undefined ? {} : { swipeDirection }),
  } as never);
  const { ui } = useToastUI({
    toast,
    store: createToastStore({ duration: Infinity }),
    onDismiss,
  });
  return { ui, onDismiss };
}

function pointer(x: number, y: number): PointerEvent {
  return {
    pointerId: 1,
    pointerType: "touch",
    button: 0,
    clientX: x,
    clientY: y,
    target: null,
    currentTarget: {
      getBoundingClientRect: () => ({ width: WIDTH, height: HEIGHT }),
    },
    preventDefault: vi.fn(),
  } as unknown as PointerEvent;
}

// Drag from (100, 100) by (dx, dy) in a few steps, then release.
function drag(ui: ReturnType<typeof setup>["ui"], dx: number, dy: number) {
  const actions = ui.value.actions;
  actions.onPointerDown(pointer(100, 100));
  for (const step of [0.25, 0.5, 0.75, 1]) {
    actions.onPointerMove(pointer(100 + dx * step, 100 + dy * step));
  }
  actions.onPointerUp(pointer(100 + dx, 100 + dy));
}

describe("swipe to dismiss", () => {
  beforeEach(() => {
    vi.useFakeTimers();
    vi.spyOn(console, "warn").mockImplementation(() => {});
  });

  afterEach(() => {
    vi.useRealTimers();
    vi.restoreAllMocks();
  });

  it("defaults to swiping right only", () => {
    const right = setup();
    drag(right.ui, 200, 0);
    vi.runAllTimers();
    expect(right.onDismiss).toHaveBeenCalledTimes(1);

    const left = setup();
    drag(left.ui, -200, 0);
    vi.runAllTimers();
    expect(left.onDismiss).not.toHaveBeenCalled();
  });

  it.each<[ToastSwipeDirection, number, number]>([
    ["left", -200, 0],
    ["right", 200, 0],
    ["up", 0, -60],
    ["down", 0, 60],
  ])("dismisses when swiped %s", (direction, dx, dy) => {
    const { ui, onDismiss } = setup(direction);
    drag(ui, dx, dy);
    vi.runAllTimers();
    expect(onDismiss).toHaveBeenCalledTimes(1);
  });

  it("blocks directions that are not allowed", () => {
    const { ui, onDismiss } = setup("up");
    drag(ui, 0, 60); // down
    drag(ui, 200, 0); // right
    vi.runAllTimers();
    expect(onDismiss).not.toHaveBeenCalled();
    expect(ui.value.styles.wrapper.transform).toBe("translate3d(0px, 0px, 0)");
  });

  it("supports several directions at once", () => {
    const { ui, onDismiss } = setup(["left", "up"]);
    drag(ui, -200, 0);
    vi.runAllTimers();
    expect(onDismiss).toHaveBeenCalledTimes(1);
  });

  it("snaps back below the threshold", () => {
    const { ui, onDismiss } = setup("up");
    drag(ui, 0, -20);
    vi.runAllTimers();
    expect(onDismiss).not.toHaveBeenCalled();
    expect(ui.value.styles.wrapper.opacity).toBe(1);
  });

  it("never moves against the locked direction", () => {
    const { ui } = setup("up");
    const actions = ui.value.actions;
    actions.onPointerDown(pointer(100, 100));
    actions.onPointerMove(pointer(100, 80)); // lock "up"
    actions.onPointerMove(pointer(100, 140)); // drag back down past start
    expect(ui.value.styles.wrapper.transform).toBe("translate3d(0px, 0px, 0)");
  });

  it("exposes the owned axis for touch-action", () => {
    expect(setup().ui.value.rootProps["data-swipe-axis"]).toBe("x");
    expect(setup("down").ui.value.rootProps["data-swipe-axis"]).toBe("y");
    expect(setup(["right", "up"]).ui.value.rootProps["data-swipe-axis"]).toBe(
      "both",
    );
  });

  it("normalizes invalid direction input", () => {
    expect([...resolveSwipeDirections("sideways")]).toEqual(["right"]);
    expect([...resolveSwipeDirections([])]).toEqual(["right"]);
    expect([...resolveSwipeDirections(["up", "nope", "up"])]).toEqual(["up"]);
    expect(swipeAxisOf(new Set(["left", "right"]))).toBe("x");
  });
});
