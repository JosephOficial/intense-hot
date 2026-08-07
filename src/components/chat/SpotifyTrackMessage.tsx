import { memo, useRef, useState } from "react";
import { Play, Pause, ExternalLink, Music2 } from "lucide-react";

export const SPOTIFY_MARKER = "##SPOTIFY##";

export interface SpotifyTrackData {
  id: string;
  name: string;
  artist: string;
  album?: string;
  cover?: string | null;
  preview?: string | null;
  url: string;
}

export function buildSpotifyContent(track: SpotifyTrackData) {
  return `${SPOTIFY_MARKER}${JSON.stringify(track)}`;
}

export function parseSpotifyTrack(content?: string | null): SpotifyTrackData | null {
  if (!content || !content.startsWith(SPOTIFY_MARKER)) return null;
  try {
    const parsed = JSON.parse(content.slice(SPOTIFY_MARKER.length));
    if (!parsed?.id || !parsed?.name) return null;
    return parsed as SpotifyTrackData;
  } catch {
    return null;
  }
}

export const SpotifyTrackMessage = memo(function SpotifyTrackMessage({ data }: { data: SpotifyTrackData }) {
  const [playing, setPlaying] = useState(false);
  const [embed, setEmbed] = useState(false);
  const audioRef = useRef<HTMLAudioElement | null>(null);

  const togglePreview = () => {
    if (!data.preview) {
      setEmbed((v) => !v);
      return;
    }
    if (!audioRef.current) {
      audioRef.current = new Audio(data.preview);
      audioRef.current.onended = () => setPlaying(false);
    }
    if (playing) {
      audioRef.current.pause();
      setPlaying(false);
    } else {
      audioRef.current.play();
      setPlaying(true);
    }
  };

  return (
    <div className="w-[270px] overflow-hidden rounded-2xl border border-emerald-500/40 bg-black/50">
      <div className="flex items-center gap-3 p-2">
        <div className="relative h-14 w-14 shrink-0 overflow-hidden rounded-xl bg-muted">
          {data.cover ? (
            <img src={data.cover} alt={`Capa de ${data.name}`} className="h-full w-full object-cover" loading="lazy" />
          ) : (
            <Music2 className="m-auto h-6 w-6 text-emerald-400" />
          )}
          <button
            type="button"
            onClick={togglePreview}
            aria-label={playing ? "Pausar prévia" : "Tocar prévia"}
            className="absolute inset-0 flex items-center justify-center bg-black/40 opacity-0 transition-opacity hover:opacity-100 focus:opacity-100"
          >
            {playing ? <Pause className="h-6 w-6 text-white" /> : <Play className="h-6 w-6 text-white" />}
          </button>
        </div>

        <div className="min-w-0 flex-1">
          <p className="truncate text-sm font-semibold text-foreground">{data.name}</p>
          <p className="truncate text-xs text-muted-foreground">{data.artist}</p>
          <div className="mt-1 flex items-center gap-2">
            <button
              type="button"
              onClick={togglePreview}
              className="rounded-full bg-emerald-500 px-3 py-0.5 text-[11px] font-semibold text-black"
            >
              {data.preview ? (playing ? "Pausar" : "Ouvir") : embed ? "Fechar" : "Tocar aqui"}
            </button>
            <a
              href={data.url}
              target="_blank"
              rel="noreferrer"
              className="inline-flex items-center gap-1 text-[11px] text-emerald-400 hover:underline"
            >
              Spotify <ExternalLink className="h-3 w-3" />
            </a>
          </div>
        </div>
      </div>

      {embed && (
        <iframe
          title={`Spotify - ${data.name}`}
          src={`https://open.spotify.com/embed/track/${data.id}`}
          width="100%"
          height="80"
          frameBorder="0"
          allow="encrypted-media"
          className="block"
        />
      )}
    </div>
  );
});
