import Link from "next/link";
import { resolveBuyUrl } from "@/features/music/links";
import type { Beat } from "@/features/music/types";
import { BeatPlayer } from "./BeatPlayer";
import { Cover } from "./Cover";
import { Disc } from "./Disc";

const releaseDate = new Intl.DateTimeFormat("en-GB", { day: "numeric", month: "short", year: "numeric", timeZone: "UTC" });

export function BeatDetail({ beat }: { beat: Beat }) {
  const date = beat.releasedOn ? new Date(`${beat.releasedOn}T00:00:00Z`) : null;
  const metadata = [
    { name: "Tempo", value: beat.bpm ? `${beat.bpm} BPM` : null },
    { name: "Key", value: beat.musicalKey },
    { name: "Released", value: date && Number.isFinite(date.getTime()) ? releaseDate.format(date) : null },
  ].filter(({ value }) => value);

  return (
    <article className="cd-detail cd-width" aria-labelledby="beat-title">
      <Link href="/" className="cd-detail__back">All instrumentals</Link>
      <div className="cd-detail__grid">
        <div className="cd-detail__art">
          {beat.background && (
            <div className="cd-detail__texture" aria-hidden>
              <Cover image={beat.background} title={beat.title} sizes="(max-width: 640px) 92vw, 540px" />
            </div>
          )}
          <Disc>
            <Cover image={beat.cover} title={beat.title} sizes="(max-width: 640px) 50vw, 400px" eager />
          </Disc>
        </div>

        <div className="cd-detail__content">
          <header>
            <p className="cd-kicker">{beat.artist} / Instrumental</p>
            <h1 id="beat-title">{beat.title}</h1>
          </header>
          {metadata.length > 0 && (
            <dl className="cd-detail__meta">
              {metadata.map(({ name, value }) => (
                <div key={name}><dt>{name}</dt><dd>{value}</dd></div>
              ))}
            </dl>
          )}
          <p className="cd-detail__description">{beat.description || `Hip-hop instrumental produced by ${beat.artist}.`}</p>
          {beat.audioUrl ? (
            <BeatPlayer
              durationSeconds={beat.durationSeconds}
              track={{ id: beat.id, title: beat.title, artist: beat.artist, src: beat.audioUrl, slug: beat.slug, cover: beat.cover?.src }}
            />
          ) : <p className="cd-detail__description">Preview unavailable.</p>}
          <a className="cd-license" href={resolveBuyUrl(beat.buyUrl)} target="_blank" rel="noopener noreferrer">
            License on Traktrain
          </a>
        </div>
      </div>
    </article>
  );
}
