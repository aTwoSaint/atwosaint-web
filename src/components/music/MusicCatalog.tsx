import Link from "next/link";
import { PlayIcon } from "@/components/night/icons";
import { resolveBuyUrl } from "@/features/music/links";
import type { Beat } from "@/features/music/types";
import { Cover } from "./Cover";
import { Disc } from "./Disc";

export function MusicCatalog({ beats }: { beats: Beat[] }) {
  return (
    <div className="cd-catalog cd-width">
      <header className="cd-intro">
        <p className="cd-kicker">Independent hip-hop</p>
        <h1>Instrumentals<span aria-hidden>.</span></h1>
        <p className="cd-intro__copy">Pick a disc to hear a preview and license the beat on Traktrain.</p>
      </header>

      <section className="cd-library" aria-labelledby="catalog-title">
        <header className="cd-library__header">
          <h2 id="catalog-title">Disc collection</h2>
          <p>{beats.length} {beats.length === 1 ? "instrumental" : "instrumentals"}</p>
        </header>
        {beats.length ? (
          <ul className="cd-grid" role="list">
            {beats.map((beat, index) => (
              <li key={beat.id} className="cd-slot">
                <Link href={`/music/${beat.slug}`} prefetch={false} className="cd-entry">
                  {beat.background && (
                    <span className="cd-entry__texture" aria-hidden>
                      <Cover image={beat.background} title={beat.title} sizes="(max-width: 640px) 48vw, 420px" />
                    </span>
                  )}
                  <Disc>
                    <Cover image={beat.cover} title={beat.title} eager={index < 6} sizes="(max-width: 640px) 40vw, 242px" />
                  </Disc>
                  <span className="cd-entry__caption">
                    <span className="cd-entry__track">
                      <span className="cd-entry__title">{beat.title}</span>
                      <span className="cd-entry__meta">{beat.bpm ? `${beat.bpm} BPM` : beat.artist}</span>
                    </span>
                    <span className="cd-entry__icon" aria-hidden><PlayIcon width={16} height={16} /></span>
                  </span>
                </Link>
              </li>
            ))}
          </ul>
        ) : (
          <div className="cd-empty">
            <p>New instrumentals are on the way.</p>
            <a href={resolveBuyUrl()} target="_blank" rel="noopener noreferrer">Browse Traktrain</a>
          </div>
        )}
      </section>
    </div>
  );
}
