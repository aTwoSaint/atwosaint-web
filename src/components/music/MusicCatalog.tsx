import { resolveBuyUrl } from "@/features/music/links";
import type { Beat } from "@/features/music/types";
import { Cover } from "./Cover";
import { Disc } from "./Disc";
import { MusicOrbit } from "./MusicOrbit";

export function MusicCatalog({ beats }: { beats: Beat[] }) {
  if (beats.length === 0) {
    return (
      <section className="cd-empty cd-width" aria-labelledby="empty-catalog">
        <h1 id="empty-catalog">Instrumentals</h1>
        <p>New instrumentals are on the way.</p>
        <a href={resolveBuyUrl()} target="_blank" rel="noopener noreferrer">Browse Traktrain</a>
      </section>
    );
  }

  return (
    <MusicOrbit tracks={beats.map(({ title, slug, bpm, musicalKey }) => ({ title, slug, bpm, musicalKey }))}>
      {beats.map((beat, index) => (
        <li key={beat.id} className="cd-orbit__item" data-disc-index={index}>
          <div className="cd-orbit__float">
            {beat.background && (
              <span className="cd-orbit__texture" aria-hidden>
                <Cover image={beat.background} title={beat.title} sizes="(max-width: 640px) 80vw, 650px" />
              </span>
            )}
            <Disc href={`/music/${beat.slug}`} title={beat.title}>
              <Cover
                image={beat.cover}
                title={beat.title}
                eager={index < 2}
                sizes="(max-width: 640px) 84vw, min(47vw, 65vh, 720px)"
              />
            </Disc>
          </div>
        </li>
      ))}
    </MusicOrbit>
  );
}
