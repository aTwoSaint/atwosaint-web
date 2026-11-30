"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { useAudio } from "@/features/audio/AudioProvider";
import { PauseIcon, PlayIcon } from "./icons";

/** Control del beat cargado cuando su ficha no está a la vista. */
export function MiniPlayer() {
  const { track, playing, toggle } = useAudio();
  const pathname = usePathname();
  if (!track || pathname === `/music/${track.slug}` || pathname === `/music/${track.id}`) return null;
  return (
    <div className="nv-mini" role="region" aria-label="Now playing">
      <button
        type="button"
        className="nv-mini__btn"
        onClick={() => toggle(track)}
        aria-label={playing ? `Pause ${track.title}` : `Play ${track.title}`}
      >
        {playing ? <PauseIcon width={16} height={16} /> : <PlayIcon width={16} height={16} />}
      </button>
      <Link href={`/music/${track.slug}`} className="nv-mini__text">
        <span className="nv-mini__label">{playing ? "Now playing" : "Paused"}</span>
        <span className="nv-mini__title">{track.title}</span>
      </Link>
    </div>
  );
}
