import { useEffect, useState } from "react";
import { prefersReducedMotion } from "./motion";

const GLYPHS = "ABCDEFGHIJKLMNOPQRSTUVWXYZ0123456789/<>#*+=";
const KEEP = new Set([" ", "·", ",", "."]);

/** Text that "decodes" from random glyphs into the real string, once. */
const ScrambleText = ({ text, duration = 1100, delay = 250, className }) => {
  const [output, setOutput] = useState(text);

  useEffect(() => {
    if (!text || prefersReducedMotion()) {
      setOutput(text);
      return undefined;
    }

    let frame = 0;
    let startTime = 0;

    const tick = (now) => {
      if (!startTime) startTime = now + delay;
      const progress = Math.min(1, Math.max(0, (now - startTime) / duration));
      const settled = Math.floor(progress * text.length);

      setOutput(
        text
          .split("")
          .map((char, index) =>
            index < settled || KEEP.has(char)
              ? char
              : GLYPHS[Math.floor(Math.random() * GLYPHS.length)]
          )
          .join("")
      );

      if (progress < 1) frame = requestAnimationFrame(tick);
    };

    frame = requestAnimationFrame(tick);
    return () => cancelAnimationFrame(frame);
  }, [text, duration, delay]);

  return (
    <span className={className} aria-label={text}>
      <span aria-hidden="true">{output}</span>
    </span>
  );
};

export default ScrambleText;
