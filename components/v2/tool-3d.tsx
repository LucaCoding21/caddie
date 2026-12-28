"use client";

import { useEffect, useRef, useState } from "react";
import { useBuild } from "@/components/v2/build";
import type { EngineOptions, Pace, Pose, ToolState, V2Engine } from "@/components/v2/engine";
import { V2_SWAPS, V2_TOOLS, type ActionId } from "@/lib/v2";

type Props = {
  /** Must position the box (`relative h-…` or `absolute inset-0`). */
  className?: string;
  /** Still shown until the model is ready, and kept if it can't load. */
  poster: string;
  posterClassName?: string;
  label?: string;
  options?: EngineOptions;
  /** Folded pose. Defaults to a three-quarter front view. */
  rest?: Partial<Pose>;
  /** Parts to leave out while nothing is chosen. */
  idle?: Partial<ToolState>;
  /** Folds the chosen part away while the camera stays on it. */
  shut?: boolean;
  /** How fast it moves. Left out, it answers presses quickly. */
  pace?: Pace;
  /** Tighter framing for single parts, over the engine's own. */
  frames?: Partial<Record<ActionId, Partial<Pose>>>;
  /** Opens a different thing than the part that was tapped. */
  alias?: Partial<Record<ActionId, ActionId>>;
  /** Told what the mouse is over, in place of the built-in name tag. */
  onHover?: (id: ActionId | null) => void;
  /** The visitor has started turning the tool by hand. */
  onTurn?: () => void;
  shift?: [number, number];
  zoom?: number;
  sway?: number;
  /** False when a page scrubs the tool by scroll instead of by tap. */
  interactive?: boolean;
  onEngine?: (e: V2Engine | null) => void;
};

const NAMES = Object.fromEntries([...V2_TOOLS, ...V2_SWAPS].map((t) => [t.id, t.name]));

/**
 * The live V2. Reads the build from context, so any swatch, button or text field
 * on the page moves it. Drag to turn, tap a part to open it. Vertical swipes are
 * left alone (touch-action: pan-y) so it never traps a phone's scroll.
 */
export default function Tool3D({
  className = "relative",
  poster,
  posterClassName = "object-contain",
  label = "3D model of Caddie Companion V2. Drag to turn it, tap a part to open it.",
  options,
  rest,
  idle,
  shut = false,
  pace,
  frames,
  alias,
  onHover,
  onTurn,
  shift,
  zoom = 1,
  sway = 0,
  interactive = true,
  onEngine,
}: Props) {
  const canvasRef = useRef<HTMLCanvasElement>(null);
  const engineRef = useRef<V2Engine | null>(null);
  const [state, setState] = useState<"loading" | "ready" | "failed">("loading");
  const { panel, flag, engraving, action, toggle } = useBuild();

  // Latest values for the async mount, without re-creating the WebGL context.
  const live = useRef({ panel, flag, engraving, action, rest, shift, zoom, sway, options, onEngine });
  useEffect(() => {
    live.current = { panel, flag, engraving, action, rest, shift, zoom, sway, options, onEngine };
  });

  useEffect(() => {
    let engine: V2Engine | null = null;
    let gone = false;
    (async () => {
      const mod = await import("@/components/v2/engine");
      if (gone || !canvasRef.current) return;
      const l = live.current;
      engine = new mod.V2Engine(canvasRef.current, l.options);
      await engine.load();
      if (gone) return;
      const n = live.current;
      engine.setPanel(n.panel);
      engine.setFlag(n.flag);
      engine.engrave(n.engraving);
      engine.zoom = n.zoom;
      engine.sway = n.sway;
      if (n.shift) engine.shift = n.shift;
      engine.show(n.action, { ...mod.REST, ...n.rest });
      engine.settle();
      // Paint once before the poster fades, even in a background tab.
      engine.renderNow();
      engineRef.current = engine;
      setState("ready");
      n.onEngine?.(engine);
    })().catch((e) => {
      console.warn("V2 model could not load", e);
      if (!gone) setState("failed");
    });
    return () => {
      gone = true;
      engineRef.current = null;
      live.current.onEngine?.(null);
      engine?.dispose();
    };
  }, []);

  useEffect(() => { engineRef.current?.setPanel(panel); }, [panel, state]);

  const shownFlag = useRef(flag);
  useEffect(() => {
    const e = engineRef.current;
    if (!e || shownFlag.current === flag) return;
    shownFlag.current = flag;
    e.setFlag(flag, true);
  }, [flag, state]);

  useEffect(() => { engineRef.current?.engrave(engraving); }, [engraving, state]);

  // Before the move itself, so the move is made at this pace.
  useEffect(() => {
    const e = engineRef.current;
    if (e && pace) e.pace = pace;
  }, [pace, state]);

  useEffect(() => {
    const e = engineRef.current;
    if (!e || !interactive) return;
    import("@/components/v2/engine").then((m) => {
      if (engineRef.current !== e) return;
      e.show(action, { ...m.REST, ...live.current.rest });
      if (shut) e.peek({});
      else if (idle && !action) e.peek(idle);
      const frame = action && frames?.[action];
      if (frame) e.target.pose = { ...e.target.pose, ...frame };
    });
  }, [action, interactive, state, idle, shut, frames, rest?.yaw, rest?.pitch]);

  const [sx, sy] = shift ?? [0, 0];
  useEffect(() => {
    const e = engineRef.current;
    if (!e) return;
    e.shift = [sx, sy];
    e.zoom = zoom;
    e.wake();
  }, [sx, sy, zoom, state]);

  // With a mouse, whatever is under the pointer says its name before you click.
  const tip = useRef<HTMLSpanElement>(null);
  const hint = (hit: ActionId | null, x = 0, y = 0) => {
    const t = tip.current;
    if (!t) return;
    t.style.opacity = hit ? "1" : "0";
    if (!hit) return;
    t.textContent = hit === action ? "Put it back" : NAMES[hit];
    const b = t.parentElement!.getBoundingClientRect();
    t.style.transform = `translate(${x - b.left}px, ${y - b.top - 18}px) translate(-50%, -100%)`;
  };

  const under = (e: V2Engine, x: number, y: number) => {
    const hit = e.pick(x, y);
    return hit && (alias?.[hit] ?? hit);
  };

  // Drag to turn, tap to open.
  const press = useRef<{ x: number; y: number; moved: number } | null>(null);
  const handlers = interactive
    ? {
        onPointerDown: (ev: React.PointerEvent<HTMLCanvasElement>) => {
          if (ev.button) return;
          press.current = { x: ev.clientX, y: ev.clientY, moved: 0 };
          ev.currentTarget.setPointerCapture(ev.pointerId);
          if (engineRef.current) engineRef.current.held = true;
        },
        onPointerMove: (ev: React.PointerEvent<HTMLCanvasElement>) => {
          const e = engineRef.current;
          if (!e) return;
          const p = press.current;
          if (!p) {
            if (ev.pointerType === "mouse") {
              const hit = under(e, ev.clientX, ev.clientY);
              ev.currentTarget.style.cursor = hit ? "pointer" : "grab";
              if (!onHover) hint(hit, ev.clientX, ev.clientY);
              else onHover(hit);
            }
            return;
          }
          const dx = ev.clientX - p.x;
          const dy = ev.clientY - p.y;
          const was = p.moved;
          p.moved += Math.abs(dx) + Math.abs(dy);
          if (was <= 4 && p.moved > 4) hint(null);
          // A finger moving mostly up or down is scrolling the page, not turning the tool.
          if (p.moved > 4 && (ev.pointerType !== "touch" || Math.abs(dx) > Math.abs(dy))) onTurn?.();
          p.x = ev.clientX;
          p.y = ev.clientY;
          if (p.moved > 4) {
            ev.currentTarget.style.cursor = "grabbing";
            e.turn(dx, ev.pointerType === "touch" ? 0 : dy);
          }
        },
        onPointerUp: (ev: React.PointerEvent<HTMLCanvasElement>) => {
          const p = press.current;
          press.current = null;
          const e = engineRef.current;
          if (!e) return;
          e.held = false;
          e.wake();
          if (p && p.moved <= 6) {
            const hit = under(e, ev.clientX, ev.clientY);
            hint(null);
            if (hit) toggle(hit);
          }
        },
        onPointerLeave: () => (onHover ? onHover(null) : hint(null)),
        onPointerCancel: () => {
          press.current = null;
          if (engineRef.current) engineRef.current.held = false;
        },
      }
    : {};

  return (
    <div className={className}>
      {/* eslint-disable-next-line @next/next/no-img-element */}
      <img
        src={poster}
        alt=""
        // Posters are shot at the folded pose, so matching the camera's shift and
        // zoom here lines them up with the model's first frame.
        style={{ transform: `translate(${-sx * 100}%, ${-sy * 100}%) scale(${1 / zoom})` }}
        className={`pointer-events-none absolute inset-0 h-full w-full transition-opacity duration-500 ${posterClassName} ${
          state === "ready" ? "opacity-0" : "opacity-100"
        }`}
      />
      <canvas
        ref={canvasRef}
        role="img"
        aria-label={label}
        className={`absolute inset-0 h-full w-full transition-opacity duration-500 ${
          interactive ? "cursor-grab touch-pan-y" : "pointer-events-none"
        } ${state === "ready" ? "opacity-100" : "opacity-0"}`}
        {...handlers}
      />
      {interactive && (
        <span
          ref={tip}
          aria-hidden
          className="pointer-events-none absolute left-0 top-0 z-10 whitespace-nowrap rounded-md bg-black px-2.5 py-1.5 font-inter text-sm font-medium leading-none text-white opacity-0 transition-opacity duration-150"
        />
      )}
      {state === "failed" && (
        <p className="absolute inset-x-0 bottom-4 text-center font-inter text-sm opacity-70">
          The 3D view can&apos;t load on this device.
        </p>
      )}
    </div>
  );
}
