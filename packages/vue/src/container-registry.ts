import { warnInDev } from "./errors";

/**
 * Tracks mounted <ToastContainer> instances per store by their `id` prop so
 * that misconfigurations (duplicate ids, toasts targeting a container that is
 * not mounted) can be surfaced with a one-shot console warning. Scoped per
 * store: a subtree with its own provided store may mount its own default
 * container without tripping the duplicate warning.
 */
type ContainerCounts = Map<string | undefined, number>;

const mountedByStore = new WeakMap<object, ContainerCounts>();
const warnedKeys = new Set<string>();

function countsFor(store: object): ContainerCounts {
  let counts = mountedByStore.get(store);
  if (!counts) {
    counts = new Map();
    mountedByStore.set(store, counts);
  }
  return counts;
}

function containerLabel(id: string | undefined): string {
  return id === undefined ? "the default container" : `container id "${id}"`;
}

function warnOnce(key: string, message: string): void {
  if (warnedKeys.has(key)) {
    return;
  }
  warnedKeys.add(key);
  warnInDev(message);
}

export function registerContainer(store: object, id: string | undefined): void {
  const counts = countsFor(store);
  const count = (counts.get(id) ?? 0) + 1;
  counts.set(id, count);

  if (count > 1) {
    warnOnce(
      `duplicate:${id ?? ""}`,
      `Multiple <ToastContainer> instances are mounted for ${containerLabel(id)} — every toast targeting it will render in each of them.`,
    );
  }
}

export function unregisterContainer(
  store: object,
  id: string | undefined,
): void {
  const counts = countsFor(store);
  const count = (counts.get(id) ?? 0) - 1;
  if (count <= 0) {
    counts.delete(id);
  } else {
    counts.set(id, count);
  }
}

export function warnUnmountedTargets(
  store: object,
  toasts: ReadonlyArray<{ containerId?: string }>,
): void {
  const counts = countsFor(store);
  for (const toast of toasts) {
    if ((counts.get(toast.containerId) ?? 0) > 0) {
      continue;
    }
    warnOnce(
      `orphan:${toast.containerId ?? ""}`,
      toast.containerId === undefined
        ? `A toast targets the default container, but no <ToastContainer> without an id is mounted.`
        : `A toast targets containerId "${toast.containerId}", but no <ToastContainer id="${toast.containerId}"> is mounted.`,
    );
  }
}
