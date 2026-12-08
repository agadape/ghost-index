"use client";

import { useEffect } from "react";
import Lenis from "lenis";
import { INTRO } from "./intro";

// Eased wheel scrolling on the landing, so the scroll scenes glide instead of stepping.
export function SmoothScroll() {
  useEffect(() => {
    if (window.matchMedia("(prefers-reduced-motion: reduce)").matches) return;
    let lenis: Lenis | null = null;
    let raf = 0;
    const loop = (t: number) => {
      lenis?.raf(t);
      raf = requestAnimationFrame(loop);
    };
    // Start after the opening curtain lifts, so the intro cannot be scrolled past.
    const start = setTimeout(() => {
      lenis = new Lenis({ lerp: 0.09, smoothWheel: true });
      raf = requestAnimationFrame(loop);
    }, INTRO * 1000);
    return () => {
      clearTimeout(start);
      cancelAnimationFrame(raf);
      lenis?.destroy();
    };
  }, []);
  return null;
}
