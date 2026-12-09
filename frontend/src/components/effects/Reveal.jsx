import { forwardRef, useEffect, useRef } from "react";
import { observeReveal } from "./motion";

/**
 * Fades, lifts and un-blurs its content the first time it scrolls into view.
 * `delay` (ms) staggers siblings.
 */
const Reveal = forwardRef(
  ({ as: Tag = "div", delay = 0, style, children, ...rest }, forwardedRef) => {
    const localRef = useRef(null);

    useEffect(() => {
      const element = localRef.current;
      return element ? observeReveal(element) : undefined;
    }, []);

    const setRef = (node) => {
      localRef.current = node;
      if (typeof forwardedRef === "function") forwardedRef(node);
      else if (forwardedRef) forwardedRef.current = node;
    };

    return (
      <Tag
        ref={setRef}
        data-reveal=""
        style={{ ...style, "--reveal-delay": `${delay}ms` }}
        {...rest}
      >
        {children}
      </Tag>
    );
  }
);

Reveal.displayName = "Reveal";

export default Reveal;
