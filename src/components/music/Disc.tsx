"use client";

import Link from "next/link";
import { useRef, type MouseEvent, type PointerEvent, type ReactNode } from "react";

type Angles = { x: number; y: number };
type Gesture = { id: number; x: number; y: number; from: Angles; dragging: boolean };

function clearTilt(surface: HTMLElement) {
  surface.style.removeProperty("--tilt-x");
  surface.style.removeProperty("--tilt-y");
  surface.style.removeProperty("--shine");
}

export function Disc({ children, href, title }: { children: ReactNode; href?: string; title?: string }) {
  const orientation = useRef<Angles>({ x: 0, y: 0 });
  const gesture = useRef<Gesture | null>(null);
  const cancelClick = useRef(false);

  function begin(event: PointerEvent<HTMLAnchorElement>) {
    if (event.button !== 0 || !event.isPrimary) return;
    cancelClick.current = false;
    gesture.current = { id: event.pointerId, x: event.clientX, y: event.clientY, from: orientation.current, dragging: false };
  }

  function move(event: PointerEvent<HTMLElement>) {
    const surface = event.currentTarget;
    const start = gesture.current;
    if (start?.id === event.pointerId) {
      const dx = event.clientX - start.x;
      const dy = event.clientY - start.y;
      if (!start.dragging) {
        if (Math.hypot(dx, dy) < 7 || (event.pointerType === "touch" && Math.abs(dy) >= Math.abs(dx))) return;
        start.dragging = true;
        cancelClick.current = true;
        surface.setPointerCapture(event.pointerId);
        surface.dataset.grabbing = "true";
        clearTilt(surface);
      }
      const angles = { x: (start.from.x - dy * 0.68) % 360, y: (start.from.y + dx * 0.78) % 360 };
      orientation.current = angles;
      surface.style.setProperty("--drag-x", `${angles.x}deg`);
      surface.style.setProperty("--drag-y", `${angles.y}deg`);
      surface.style.setProperty("--shine", `${115 + angles.y}deg`);
      return;
    }

    if (event.pointerType !== "mouse" || window.matchMedia("(prefers-reduced-motion: reduce)").matches) return;
    const rect = surface.getBoundingClientRect();
    const x = (event.clientX - rect.left) / rect.width - 0.5;
    const y = (event.clientY - rect.top) / rect.height - 0.5;
    surface.style.setProperty("--tilt-x", `${-y * 20}deg`);
    surface.style.setProperty("--tilt-y", `${x * 24}deg`);
    surface.style.setProperty("--shine", `${115 + x * 65}deg`);
  }

  function end(event: PointerEvent<HTMLAnchorElement>) {
    if (gesture.current?.id !== event.pointerId) return;
    gesture.current = null;
    delete event.currentTarget.dataset.grabbing;
    clearTilt(event.currentTarget);
  }

  function leave(event: PointerEvent<HTMLElement>) {
    if (gesture.current?.dragging) return;
    gesture.current = null;
    clearTilt(event.currentTarget);
  }

  function navigate(event: MouseEvent<HTMLAnchorElement>) {
    if (event.detail !== 0 && cancelClick.current) event.preventDefault();
    cancelClick.current = false;
  }

  const model = (
    <>
      <span className="cd-object" aria-hidden>
        <span className="cd-platter cd-platter--front">
          <span className="cd-art">{children}</span>
          <span className="cd-reflection" />
          <span className="cd-hub" />
        </span>
        <span className="cd-platter cd-platter--back">
          <span className="cd-foil" />
          <span className="cd-hub" />
        </span>
      </span>
      <span className="cd-sketch" aria-hidden />
    </>
  );

  if (!href) {
    return <span className="cd-scene" onPointerMove={move} onPointerLeave={leave} aria-hidden>{model}</span>;
  }

  return (
    <Link
      href={href}
      prefetch={false}
      className="cd-scene cd-scene--link"
      aria-label={title}
      draggable={false}
      onPointerDown={begin}
      onPointerMove={move}
      onPointerUp={end}
      onPointerCancel={end}
      onLostPointerCapture={end}
      onPointerLeave={leave}
      onClick={navigate}
    >
      {model}
    </Link>
  );
}
