// Docs tabs and code groups keep every panel mounted and only hide the
// inactive ones, so switching jumps the page height. This animates those
// height changes (same timing as the studio) without touching Nuxt UI.
// Fast switching retargets a running animation from its current height.

const DURATION = 180;
const SELECTOR = '.tf-docs-shell main :has(> [role="tablist"])';

export default defineNuxtPlugin((nuxtApp) => {
  if (window.matchMedia("(prefers-reduced-motion: reduce)").matches) {
    return;
  }

  const heights = new WeakMap<HTMLElement, number>();
  const timers = new WeakMap<HTMLElement, number>();
  const watched = new WeakSet<Element>();
  const owners = new WeakMap<Element, HTMLElement>();

  // Height the content needs, read from the children so the block's own
  // (possibly animating) height is never touched: resetting it mid-way
  // would cancel the running transition.
  function naturalHeight(el: HTMLElement) {
    const top = el.getBoundingClientRect().top;
    let bottom = top;
    for (const child of el.children) {
      const rect = child.getBoundingClientRect();
      if (rect.height > 0) {
        bottom = Math.max(
          bottom,
          rect.bottom + parseFloat(getComputedStyle(child).marginBottom),
        );
      }
    }
    const style = getComputedStyle(el);
    return (
      bottom -
      top +
      parseFloat(style.paddingBottom) +
      parseFloat(style.borderBottomWidth)
    );
  }

  function update(el: HTMLElement) {
    const next = naturalHeight(el);
    const previous = heights.get(el);
    if (previous === undefined || Math.abs(next - previous) < 2) {
      heights.set(el, next);
      return;
    }
    heights.set(el, next);
    // Mid-animation the block has a fixed height, so its box is what is on
    // screen; otherwise the box already has the new size and the last known
    // height is the start.
    const from = el.style.height ? el.getBoundingClientRect().height : previous;
    el.style.transition = "none";
    el.style.overflow = "hidden";
    el.style.height = `${from}px`;
    void el.offsetHeight;
    el.style.transition = `height ${DURATION}ms ease-out`;
    el.style.height = `${next}px`;

    window.clearTimeout(timers.get(el));
    timers.set(
      el,
      window.setTimeout(() => {
        el.style.removeProperty("height");
        el.style.removeProperty("transition");
        el.style.removeProperty("overflow");
      }, DURATION + 40),
    );
  }

  // Watch the block and its panels: while the block has a fixed height
  // during an animation, only the panels report content changes.
  const observer = new ResizeObserver((entries) => {
    const changed = new Set<HTMLElement>();
    for (const entry of entries) {
      const owner = owners.get(entry.target);
      if (owner) {
        changed.add(owner);
      }
    }
    changed.forEach(update);
  });

  function watchPage() {
    for (const el of document.querySelectorAll<HTMLElement>(SELECTOR)) {
      if (watched.has(el)) {
        continue;
      }
      watched.add(el);
      heights.set(el, el.getBoundingClientRect().height);
      for (const part of [el, ...el.children]) {
        owners.set(part, el);
        observer.observe(part);
      }
    }
  }

  nuxtApp.hook("app:mounted", () => {
    requestAnimationFrame(watchPage);
  });
  nuxtApp.hook("page:finish", () => {
    requestAnimationFrame(watchPage);
  });
});
