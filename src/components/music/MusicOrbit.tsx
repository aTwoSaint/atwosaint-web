"use client";

import Link from "next/link";
import { useEffect, useRef, useState, type CSSProperties, type FocusEvent, type KeyboardEvent, type ReactNode } from "react";

type OrbitTrack = {
  title: string;
  slug: string;
  bpm?: number;
  musicalKey?: string;
};

function measure(section: HTMLElement, stage: HTMLDivElement) {
  const top = Number.parseFloat(getComputedStyle(stage).top) || 0;
  return { offset: top - section.getBoundingClientRect().top, travel: section.offsetHeight - stage.offsetHeight };
}

export function MusicOrbit({ tracks, children }: { tracks: OrbitTrack[]; children: ReactNode }) {
  const section = useRef<HTMLElement>(null);
  const stage = useRef<HTMLDivElement>(null);
  const index = useRef(0);
  const requestedIndex = useRef<number | null>(null);
  const [active, setActive] = useState(0);
  const last = tracks.length - 1;
  const focused = Math.min(active, last);
  const track = tracks[focused];
  const count = (value: number) => String(value).padStart(2, "0");

  useEffect(() => {
    const root = section.current;
    const scene = stage.current;
    if (!root || !scene) return;
    root.dataset.ready = "true";

    let frame = 0;
    const update = () => {
      frame = 0;
      const { offset, travel } = measure(root, scene);
      const fraction = travel ? Math.min(1, Math.max(0, offset / travel)) : 0;
      const next = Math.round(fraction * last);

      root.style.setProperty("--orbit-progress", String(fraction));
      if (index.current !== next) {
        index.current = next;
        setActive(next);
      }
      if (requestedIndex.current !== null && Math.abs(fraction * last - requestedIndex.current) < 0.015) {
        requestedIndex.current = null;
      }
    };

    function schedule() {
      if (!frame) frame = requestAnimationFrame(update);
    }

    function resetNavigation() {
      requestedIndex.current = null;
    }

    const resize = new ResizeObserver(schedule);
    resize.observe(scene);
    window.addEventListener("scroll", schedule, { passive: true });
    window.addEventListener("wheel", resetNavigation, { passive: true });
    window.addEventListener("touchstart", resetNavigation, { passive: true });
    window.addEventListener("scrollend", resetNavigation);
    schedule();

    return () => {
      cancelAnimationFrame(frame);
      resize.disconnect();
      window.removeEventListener("scroll", schedule);
      window.removeEventListener("wheel", resetNavigation);
      window.removeEventListener("touchstart", resetNavigation);
      window.removeEventListener("scrollend", resetNavigation);
      delete root.dataset.ready;
    };
  }, [last]);

  function go(target: number, animate = true) {
    if (!section.current || !stage.current || last === 0) return;
    const next = Math.min(last, Math.max(0, target));
    const { offset, travel } = measure(section.current, stage.current);
    const smooth = animate && !window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    requestedIndex.current = smooth ? next : null;
    window.scrollTo({ top: window.scrollY - offset + (next / last) * travel, behavior: smooth ? "smooth" : "instant" });
  }

  function move(direction: number) {
    go((requestedIndex.current ?? index.current) + direction);
  }

  function handleKeys(event: KeyboardEvent<HTMLElement>) {
    if (event.altKey || event.ctrlKey || event.metaKey || last === 0) return;
    switch (event.key) {
      case "ArrowLeft":
        move(-1);
        break;
      case "ArrowRight":
        move(1);
        break;
      case "Home":
        go(0);
        break;
      case "End":
        go(last);
        break;
      default:
        return;
    }
    event.preventDefault();
  }

  function revealFocus(event: FocusEvent<HTMLUListElement>) {
    if (!event.target.matches(":focus-visible")) return;
    const item = event.target.closest<HTMLElement>("[data-disc-index]");
    if (item) go(Number(item.dataset.discIndex), false);
  }

  return (
    <section
      ref={section}
      className="cd-orbit"
      aria-labelledby="catalog-title"
      style={{ "--beat-steps": last } as CSSProperties}
      onKeyDown={handleKeys}
    >
      <div ref={stage} className="cd-orbit__stage">
        <div className="cd-orbit__field" aria-hidden />
        <header className="cd-orbit__info">
          <h1 id="catalog-title" className="cd-kicker">Instrumentals</h1>
          <div className="cd-orbit__selection">
            <h2>{track.title}</h2>
            {(track.bpm || track.musicalKey) && (
              <p className="cd-orbit__meta">
                {track.bpm && <span>{track.bpm} BPM</span>}
                {track.musicalKey && <span>{track.musicalKey}</span>}
              </p>
            )}
            <Link className="cd-orbit__listen" href={`/music/${track.slug}`} prefetch={false}>Listen &amp; license</Link>
          </div>
        </header>

        <div className="cd-orbit__viewport">
          <ul className="cd-orbit__track" aria-label="Beat discs" role="list" onFocus={revealFocus}>
            {children}
          </ul>
        </div>

        <div className="cd-orbit__hud">
          <p className="cd-orbit__instructions">
            {last > 0 && <><span className="cd-orbit__wheel">Scroll to browse</span><span className="cd-orbit__touch">Swipe up to browse</span><span aria-hidden> · </span></>}
            Drag a disc to spin
          </p>
          {last > 0 && (
            <nav className="cd-orbit__controls" aria-label="Browse instrumentals">
              <button type="button" onClick={() => move(-1)} disabled={focused === 0} aria-label="Previous disc">Previous</button>
              <span className="cd-orbit__count" aria-label={`Disc ${focused + 1} of ${tracks.length}`}>{count(focused + 1)}<span aria-hidden> / </span>{count(tracks.length)}</span>
              <button type="button" onClick={() => move(1)} disabled={focused === last} aria-label="Next disc">Next</button>
            </nav>
          )}
        </div>
      </div>
    </section>
  );
}
