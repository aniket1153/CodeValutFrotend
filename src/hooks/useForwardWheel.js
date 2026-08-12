import { useEffect, useRef } from "react";

/**
 * When wheel happens on a nested scroll area that can't scroll further,
 * forward the delta to the nearest .content-scroll parent so mouse wheel
 * never "gets stuck".
 */
export function useForwardWheel(selector = ".content-scroll") {
  const ref = useRef(null);

  useEffect(() => {
    const el = ref.current;
    if (!el) return;

    const onWheel = (e) => {
      const parent = el.closest(selector);
      if (!parent) return;

      const { scrollTop, scrollHeight, clientHeight } = el;
      const atTop = scrollTop <= 0;
      const atBottom = scrollTop + clientHeight >= scrollHeight - 1;
      const scrollingUp = e.deltaY < 0;
      const scrollingDown = e.deltaY > 0;

      const blocked =
        (scrollingUp && atTop) ||
        (scrollingDown && atBottom) ||
        scrollHeight <= clientHeight + 1;

      if (blocked) {
        parent.scrollTop += e.deltaY;
        e.preventDefault();
      }
    };

    el.addEventListener("wheel", onWheel, { passive: false });
    return () => el.removeEventListener("wheel", onWheel);
  }, [selector]);

  return ref;
}
