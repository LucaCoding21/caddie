import { useCallback, useEffect, useState, type RefObject } from "react";
import { useBuild } from "@/components/v2/build";
import type { ToolId } from "@/lib/v2";

/** One tool at a time, in the order of the strip under the model. In this order the tool
    makes one full turn in one direction, and never swings back on itself. */
export const TOUR: ToolId[] = ["divot", "opener", "clip", "cigar", "cleat", "brush", "spike", "marker"];

/** `rest` is after it has played through; `off` is once a visitor has taken over. */
type Phase = "fan" | "tool" | "shut" | "rest" | "off";
/** Milliseconds in each: fanning out and a look at all of them, one tool, and folding it
    before the next. The next starts while the last is still folding, so it never stops dead. */
const WAIT = { fan: 3700, tool: 3300, shut: 480 };

/** After the tools fan out, opens and closes them one by one, then fans out again and
    rests. It ends for good the moment a visitor picks, turns or changes anything, waits
    while the model is off screen, and never starts with reduced motion. */
export function useTour(ready: boolean, box: RefObject<HTMLElement | null>) {
  const { flag, panel, engraving, action, setAction } = useBuild();
  const [phase, setPhase] = useState<Phase>("fan");
  const [at, setAt] = useState(0);
  const [seen, setSeen] = useState(false);

  // Anything on show that the tour didn't put there came from the visitor.
  const look = `${flag}|${panel}|${engraving}`;
  const [first] = useState(look);
  const mine = phase === "tool" || phase === "shut" ? TOUR[at] : null;
  if (phase !== "off" && (action !== mine || look !== first)) setPhase("off");

  const on = ready && phase !== "off" && phase !== "rest";

  useEffect(() => {
    const el = box.current;
    if (!on || !el) return;
    let inView = false;
    const check = () => {
      const now = inView && !document.hidden;
      setSeen(now);
      // Off screen it goes back to everything out, and picks up from there.
      if (!now && (phase === "tool" || phase === "shut")) {
        setAction(null);
        setPhase("fan");
      }
    };
    const io = new IntersectionObserver(([e]) => { inView = e.intersectionRatio >= 0.5; check(); }, { threshold: 0.5 });
    io.observe(el);
    document.addEventListener("visibilitychange", check);
    return () => {
      io.disconnect();
      document.removeEventListener("visibilitychange", check);
    };
  }, [on, phase, box, setAction]);

  useEffect(() => {
    if (!ready || !seen || phase === "off" || phase === "rest" || matchMedia("(prefers-reduced-motion: reduce)").matches) return;
    const t = setTimeout(() => {
      // The groove cleaner is the tip of the brush, so the brush stays out for it.
      if (phase === "tool" && TOUR[at] !== "brush") return setPhase("shut");
      const next = phase === "fan" ? at : at + 1;
      if (next < TOUR.length) {
        setAt(next);
        setAction(TOUR[next]);
        setPhase("tool");
      } else {
        setAction(null);
        setPhase("rest");
      }
    }, WAIT[phase]);
    return () => clearTimeout(t);
  }, [ready, seen, phase, at, setAction]);

  const stop = useCallback(() => setPhase("off"), []);
  return { touring: on, shut: phase === "shut", opening: phase === "fan", taken: phase === "off", stop };
}
