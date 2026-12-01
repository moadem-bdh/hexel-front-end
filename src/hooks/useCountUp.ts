import { useEffect, useRef, useState } from "react";

const easeOutQuart = (x: number) => 1 - Math.pow(1 - x, 4);

// Animates a number from its previous value to `target` (used by the dashboard cards)
export default function useCountUp(target: number, duration = 1200) {
  const [value, setValue] = useState(0);
  const current = useRef(0);

  useEffect(() => {
    const start = current.current;
    const t0 = performance.now();
    let frame = 0;

    function step(now: number) {
      const progress = Math.min((now - t0) / duration, 1);
      current.current = start + (target - start) * easeOutQuart(progress);
      setValue(current.current);
      if (progress < 1) frame = requestAnimationFrame(step);
    }

    frame = requestAnimationFrame(step);
    return () => cancelAnimationFrame(frame);
  }, [target, duration]);

  return Math.round(value);
}
