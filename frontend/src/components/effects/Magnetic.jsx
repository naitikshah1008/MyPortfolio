import { useRef } from "react";
import { hasFinePointer, prefersReducedMotion } from "./motion";

/** Wrapper that lets its child lean toward the cursor. */
const Magnetic = ({ children, strength = 0.3, className = "" }) => {
  const ref = useRef(null);

  const onPointerMove = (event) => {
    const element = ref.current;
    if (!element || !hasFinePointer() || prefersReducedMotion()) return;
    const rect = element.getBoundingClientRect();
    const dx = (event.clientX - (rect.left + rect.width / 2)) * strength;
    const dy = (event.clientY - (rect.top + rect.height / 2)) * strength;
    element.style.transform = `translate3d(${dx}px, ${dy}px, 0)`;
  };

  const onPointerLeave = () => {
    if (ref.current) ref.current.style.transform = "";
  };

  return (
    <span
      ref={ref}
      className={`magnetic ${className}`}
      onPointerMove={onPointerMove}
      onPointerLeave={onPointerLeave}
    >
      {children}
    </span>
  );
};

export default Magnetic;
