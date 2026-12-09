import { useEffect, useRef } from "react";
import { hasFinePointer, prefersReducedMotion } from "./motion";

/**
 * Fixed, decorative backdrop for every page: drifting colour fields, a faint
 * engineering grid, a dot matrix that lights up around the cursor, and grain.
 */
const AmbientBackground = () => {
  const ref = useRef(null);

  useEffect(() => {
    const element = ref.current;
    if (!element || !hasFinePointer() || prefersReducedMotion()) return undefined;

    let frame = 0;
    let x = 0;
    let y = 0;

    const apply = () => {
      frame = 0;
      element.style.setProperty("--mx", `${x}px`);
      element.style.setProperty("--my", `${y}px`);
    };

    const onMove = (event) => {
      x = event.clientX;
      y = event.clientY;
      element.style.setProperty("--spot-opacity", "1");
      if (!frame) frame = requestAnimationFrame(apply);
    };

    const onLeave = () => element.style.setProperty("--spot-opacity", "0");

    window.addEventListener("pointermove", onMove, { passive: true });
    document.documentElement.addEventListener("pointerleave", onLeave);
    return () => {
      cancelAnimationFrame(frame);
      window.removeEventListener("pointermove", onMove);
      document.documentElement.removeEventListener("pointerleave", onLeave);
    };
  }, []);

  return (
    <div ref={ref} className="ambient" aria-hidden="true">
      <div className="ambient-blob a" />
      <div className="ambient-blob b" />
      <div className="ambient-blob c" />
      <div className="ambient-grid" />
      <div className="ambient-spot" />
      <div className="ambient-grain" />
    </div>
  );
};

export default AmbientBackground;
