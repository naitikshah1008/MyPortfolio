// Shared checks so every effect degrades the same way.

export const prefersReducedMotion = () =>
  typeof window !== "undefined" &&
  window.matchMedia?.("(prefers-reduced-motion: reduce)").matches;

/** Mouse/trackpad (not touch): enables hover-driven effects like tilt. */
export const hasFinePointer = () =>
  typeof window !== "undefined" &&
  window.matchMedia?.("(hover: hover) and (pointer: fine)").matches;

// One IntersectionObserver for every [data-reveal] element on the page.
let observer = null;

const getObserver = () => {
  if (observer || typeof IntersectionObserver === "undefined") return observer;
  observer = new IntersectionObserver(
    (entries) => {
      entries.forEach((entry) => {
        if (entry.isIntersecting) {
          entry.target.dataset.revealed = "true";
          observer.unobserve(entry.target);
        }
      });
    },
    { threshold: 0.12, rootMargin: "0px 0px -6% 0px" }
  );
  return observer;
};

/** Start watching an element; returns a cleanup function. */
export const observeReveal = (element) => {
  const io = getObserver();
  if (!io || prefersReducedMotion()) {
    element.dataset.revealed = "true";
    return () => {};
  }
  io.observe(element);
  return () => io.unobserve(element);
};

/**
 * Opt the page into reveal animations. Only called when the browser can
 * actually run them, so without JS or IntersectionObserver nothing is hidden.
 */
export const enableRevealAnimations = () => {
  if (
    typeof document !== "undefined" &&
    typeof IntersectionObserver !== "undefined" &&
    !prefersReducedMotion()
  ) {
    document.documentElement.classList.add("reveal-ready");
  }
};
