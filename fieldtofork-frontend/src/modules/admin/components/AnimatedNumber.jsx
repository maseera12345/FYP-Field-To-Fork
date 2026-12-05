import { useEffect, useRef, useState } from "react";
import { animate, useReducedMotion } from "framer-motion";

const defaultFormat = (n) => Math.round(n).toLocaleString("en-PK");

/** Counts up to `value`. Jumps straight to the value when the user prefers reduced motion. */
export default function AnimatedNumber({ value, format = defaultFormat, duration = 1.1, className }) {
  const reduce = useReducedMotion();
  const [shown, setShown] = useState(reduce ? value : 0);
  const latest = useRef(reduce ? value : 0);

  useEffect(() => {
    if (reduce) {
      latest.current = value;
      setShown(value);
      return undefined;
    }
    const controls = animate(latest.current, value, {
      duration,
      ease: [0.16, 1, 0.3, 1],
      onUpdate: (v) => {
        latest.current = v;
        setShown(v);
      },
    });
    return () => controls.stop();
  }, [value, duration, reduce]);

  return <span className={className}>{format(shown)}</span>;
}
