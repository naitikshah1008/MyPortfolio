import { prefersReducedMotion } from "./motion";

/**
 * Infinite horizontal ticker. The list is rendered twice and the track slides
 * by half its width, so the loop is seamless. Pauses on hover.
 */
const Marquee = ({ items, renderItem, reverse = false, secondsPerItem = 3 }) => {
  if (!items.length) return null;

  if (prefersReducedMotion()) {
    return (
      <ul className="flex flex-wrap gap-2">
        {items.map((item, index) => (
          <li key={index}>{renderItem(item)}</li>
        ))}
      </ul>
    );
  }

  const style = {
    "--marquee-duration": `${Math.max(20, items.length * secondsPerItem)}s`,
    "--marquee-direction": reverse ? "reverse" : "normal",
  };

  return (
    <div className="marquee">
      <div className="marquee-track" style={style}>
        {[0, 1].map((copy) => (
          <ul key={copy} className="flex shrink-0" aria-hidden={copy === 1 ? "true" : undefined}>
            {items.map((item, index) => (
              <li key={index} className="pr-3">
                {renderItem(item)}
              </li>
            ))}
          </ul>
        ))}
      </div>
    </div>
  );
};

export default Marquee;
