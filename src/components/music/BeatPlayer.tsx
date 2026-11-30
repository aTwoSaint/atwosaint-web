"use client";

import { PauseIcon, PlayIcon } from "@/components/night/icons";
import { formatTime, useAudio, type PlayerTrack } from "@/features/audio/AudioProvider";

export function BeatPlayer({ track, durationSeconds }: { track: PlayerTrack; durationSeconds?: number }) {
  const audio = useAudio();
  const selected = audio.track?.id === track.id;
  const playing = selected && audio.playing;
  const duration = (selected && audio.duration) || durationSeconds || 0;
  const position = selected ? Math.min(audio.current, duration) : 0;

  return (
    <section className="cd-player" aria-label="Audio preview">
      <button
        type="button"
        className="cd-player__play"
        aria-label={`${playing ? "Pause" : "Play"} ${track.title}`}
        onClick={() => audio.toggle(track)}
      >
        {playing ? <PauseIcon width={24} height={24} /> : <PlayIcon width={24} height={24} />}
      </button>
      <div className="cd-player__controls">
        <div className="cd-player__heading">
          <span>Preview</span>
          <span className="cd-player__time">{formatTime(position)} / {formatTime(duration)}</span>
        </div>
        <input
          type="range"
          min={0}
          max={duration}
          step={0.1}
          value={position}
          disabled={!selected || !audio.duration}
          onChange={(event) => audio.seek(Number(event.currentTarget.value))}
          aria-label="Playback position"
          aria-valuetext={`${formatTime(position)} of ${formatTime(duration)}`}
          style={{ "--progress": `${duration ? (position / duration) * 100 : 0}%` } as React.CSSProperties}
        />
      </div>
      {selected && audio.error && <p className="cd-player__status" role="status">Couldn’t load the preview. Select play to try again.</p>}
      {selected && audio.loading && !audio.error && <p className="cd-player__status" role="status">Loading preview…</p>}
    </section>
  );
}
