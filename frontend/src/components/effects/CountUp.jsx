import { useEffect, useRef, useState } from "react";
import { prefersReducedMotion } from "./motion";

const easeOutExpo = (t) => (t === 1 ? 1 : 1 - 2 ** (-10 * t));

/** Number that counts up from 0 when it first scrolls into view. */
const CountUp = ({ value, duration = 1600, suffix = "" }) => {
  const ref = useRef(null);
  const canAnimate = () =>
    !prefersReducedMotion() && typeof IntersectionObserver !== "undefined";
  const [display, setDisplay] = useState(() => (canAnimate() ? 0 : value));

  useEffect(() => {
    const element = ref.current;
    if (!element || !value || !canAnimate()) {
      setDisplay(value);
      return undefined;
    }

    let frame = 0;
    setDisplay(0);

    const observer = new IntersectionObserver(([entry]) => {
      if (!entry.isIntersecting) return;
      observer.disconnect();
      const start = performance.now();
      const tick = (now) => {
        const progress = Math.min(1, (now - start) / duration);
        setDisplay(Math.round(easeOutExpo(progress) * value));
        if (progress < 1) frame = requestAnimationFrame(tick);
      };
      frame = requestAnimationFrame(tick);
    });
    observer.observe(element);

    return () => {
      observer.disconnect();
      cancelAnimationFrame(frame);
    };
  }, [value, duration]);

  return (
    <span ref={ref} className="tabular-nums">
      {display}
      {suffix}
    </span>
  );
};

export default CountUp;
