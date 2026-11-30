"use client";

import type { PointerEvent, ReactNode } from "react";

export function Disc({ children }: { children: ReactNode }) {
  function tilt(event: PointerEvent<HTMLSpanElement>) {
    if (event.pointerType === "touch" || !window.matchMedia("(prefers-reduced-motion: no-preference)").matches) return;
    const surface = event.currentTarget;
    const rect = surface.getBoundingClientRect();
    const x = (event.clientX - rect.left) / rect.width - 0.5;
    const y = (event.clientY - rect.top) / rect.height - 0.5;
    surface.style.setProperty("--tilt-x", `${-y * 31}deg`);
    surface.style.setProperty("--tilt-y", `${x * 37}deg`);
    surface.style.setProperty("--spin", `${x * 22}deg`);
    surface.style.setProperty("--shine", `${100 + x * 90}deg`);
  }

  function reset(event: PointerEvent<HTMLSpanElement>) {
    const { style } = event.currentTarget;
    for (const property of ["--tilt-x", "--tilt-y", "--spin", "--shine"]) {
      style.removeProperty(property);
    }
  }

  return (
    <span className="cd-scene" onPointerMove={tilt} onPointerLeave={reset} aria-hidden>
      <span className="cd-object">
        <span className="cd-platter">
          <span className="cd-art">{children}</span>
          <span className="cd-reflection" />
          <span className="cd-hub" />
        </span>
      </span>
      <span className="cd-sketch" />
    </span>
  );
}
