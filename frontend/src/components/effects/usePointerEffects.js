import { useCallback, useRef } from "react";
import { hasFinePointer, prefersReducedMotion } from "./motion";

/**
 * Cursor-driven spotlight (--x/--y) and optional 3D tilt (--rx/--ry) plus a
 * glare position (--gx/--gy/--glare) for the element the handlers attach to.
 */
const usePointerEffects = ({ tilt = 6 } = {}) => {
  const frame = useRef(0);
  const enabled = useRef(null);

  const isEnabled = () => {
    if (enabled.current === null) {
      enabled.current = hasFinePointer() && !prefersReducedMotion();
    }
    return enabled.current;
  };

  const onPointerMove = useCallback(
    (event) => {
      if (!isEnabled()) return;
      const element = event.currentTarget;
      const { clientX, clientY } = event;

      cancelAnimationFrame(frame.current);
      frame.current = requestAnimationFrame(() => {
        const rect = element.getBoundingClientRect();
        const px = (clientX - rect.left) / rect.width;
        const py = (clientY - rect.top) / rect.height;

        element.style.setProperty("--x", `${clientX - rect.left}px`);
        element.style.setProperty("--y", `${clientY - rect.top}px`);
        if (tilt) {
          element.style.setProperty("--rx", `${(0.5 - py) * tilt}deg`);
          element.style.setProperty("--ry", `${(px - 0.5) * tilt}deg`);
          element.style.setProperty("--gx", `${px * 100}%`);
          element.style.setProperty("--gy", `${py * 100}%`);
          element.style.setProperty("--glare", "1");
        }
      });
    },
    [tilt]
  );

  const onPointerLeave = useCallback((event) => {
    cancelAnimationFrame(frame.current);
    const element = event.currentTarget;
    element.style.setProperty("--rx", "0deg");
    element.style.setProperty("--ry", "0deg");
    element.style.setProperty("--glare", "0");
  }, []);

  return { onPointerMove, onPointerLeave };
};

export default usePointerEffects;
