"use client";

import type { RefObject } from "react";
import { gsap } from "gsap";
import { useGSAP } from "@gsap/react";
import { ScrollTrigger } from "gsap/ScrollTrigger";

gsap.registerPlugin(useGSAP, ScrollTrigger);

const CALM = "(prefers-reduced-motion: no-preference)";

/**
 * Scroll motion for one section, marked up in the HTML:
 *   data-rise        fades in and rises a little
 *   data-rise-group  the same, one child after another, in the order they sit on screen
 *   data-slide-group  a row to swipe: what's inside each child comes in from the right, one
 *                    after another. Never the child itself, or scroll snapping follows it
 *   data-push        a picture that comes in from the left edge of the screen and stops
 *   data-draw        a line that draws from the left; the value is a delay in seconds
 *   data-open        a full-width section that opens out from a rounded, narrower one
 *   data-grow        a framed picture that widens to its full size on wide screens, while the
 *                    [data-settle] photos inside ease back from a closer view
 *   data-cover       a section that rises over the one before it like a sheet, while that
 *                    one's [data-under] falls behind
 * Everything plays once, except data-push, data-open, data-grow and data-cover, which follow the scroll. Nothing already on
 * screen is hidden first, and with reduced motion none of it runs. `key` sets it up again
 * when the section's contents are swapped.
 */
export function useScrollMotion(scope: RefObject<HTMLElement | null>, key: unknown = 0) {
  useGSAP(
    () => {
      const root = scope.current;
      if (!root) return;
      const mm = gsap.matchMedia();
      mm.add(CALM, () => {
        const find = (sel: string) => [...(root.matches(sel) ? [root] : []), ...root.querySelectorAll<HTMLElement>(sel)];
        const below = (el: Element) => el.getBoundingClientRect().top > innerHeight;
        const once = (trigger: Element) => ({ trigger, start: "top 86%", once: true });

        for (const el of find("[data-rise]").filter(below))
          gsap.from(el, { autoAlpha: 0, y: 24, duration: 0.7, ease: "power2.out", scrollTrigger: once(el) });
        for (const el of find("[data-rise-group]").filter(below))
          gsap.from(([...el.children] as HTMLElement[]).sort((a, b) => a.offsetTop - b.offsetTop || a.offsetLeft - b.offsetLeft), { autoAlpha: 0, y: 24, duration: 0.6, ease: "power2.out", stagger: 0.06, scrollTrigger: once(el) });
        for (const el of find("[data-slide-group]").filter(below))
          gsap.from([...el.children].map((c) => c.firstElementChild), { autoAlpha: 0, x: 56, duration: 0.8, ease: "power3.out", stagger: 0.09, clearProps: "transform", scrollTrigger: once(el) });
        for (const el of find("[data-draw]").filter(below))
          gsap.fromTo(
            el,
            { clipPath: "inset(-10px 100% -10px 0px)" },
            { clipPath: "inset(-10px 0% -10px 0px)", duration: 0.9, delay: Number(el.dataset.draw) || 0, ease: "power2.inOut", scrollTrigger: once(el) },
          );
        for (const el of find("[data-push]").filter((e) => e.offsetWidth))
          gsap.fromTo(el, { xPercent: -70 }, { xPercent: 0, ease: "power1.out", scrollTrigger: { trigger: el.parentElement, start: "top 98%", end: "top 62%", scrub: true } });
        for (const el of find("[data-open]"))
          gsap.fromTo(
            el,
            { clipPath: "inset(0% 5% 0% 5% round 28px)" },
            { clipPath: "inset(0% 0% 0% 0% round 0px)", ease: "none", scrollTrigger: { trigger: el, start: "top bottom", end: "top 25%", scrub: true } },
          );
        for (const el of find("[data-grow]")) {
          const grow = gsap.timeline({ defaults: { ease: "none", duration: 1 }, scrollTrigger: { trigger: el, start: "top bottom", end: "top 45%", scrub: true } });
          if (matchMedia("(min-width: 64rem)").matches) grow.fromTo(el, { clipPath: "inset(7% 10% 0% 10% round 28px)" }, { clipPath: "inset(0% 0% 0% 0% round 12px)" }, 0);
          grow.fromTo(el.querySelectorAll("[data-settle]"), { scale: 1.2 }, { scale: 1 }, 0);
        }
        for (const el of find("[data-cover]")) {
          const sheet = gsap.timeline({ defaults: { ease: "none" }, scrollTrigger: { trigger: el, start: "top bottom", end: "top top", scrub: true, invalidateOnRefresh: true } });
          sheet.fromTo(el, { borderRadius: "28px 28px 0px 0px" }, { borderRadius: "0px 0px 0px 0px", duration: 1 }, 0);
          const under = el.previousElementSibling?.querySelector("[data-under]");
          // Nothing is covered until the sheet is halfway up, so all of the last section is seen.
          if (under) sheet.fromTo(under, { y: 0 }, { y: () => innerHeight * 0.27, duration: 0.55, ease: "power1.in" }, 0.45);
        }
      });
      // The sections below have moved if this one changed height.
      ScrollTrigger.refresh();
    },
    { scope, dependencies: [key], revertOnUpdate: true },
  );
}

/** Every [data-word] inside darkens in turn as the text scrolls up the screen. */
export function useLightUp(scope: RefObject<HTMLElement | null>, key: string) {
  useGSAP(
    () => {
      const mm = gsap.matchMedia();
      mm.add(CALM, () => {
        gsap.fromTo(
          "[data-word]",
          { color: "#c6c6cb" },
          { color: "#000000", ease: "none", stagger: 0.1, duration: 0.4, scrollTrigger: { trigger: scope.current, start: "top 82%", end: "bottom 62%", scrub: 0.3 } },
        );
      });
    },
    { scope, dependencies: [key], revertOnUpdate: true },
  );
}
