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
      // Músicas antigas (id do Spotify) usam o player embutido; novas abrem no Spotify
      if (/^[A-Za-z0-9]{22}$/.test(data.id)) setEmbed((v) => !v);
      else window.open(data.url, "_blank", "noopener");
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
    <div className="w-[290px] max-w-full">
      <div className="flex items-center gap-3 rounded-[22px] border border-emerald-400/30 bg-gradient-to-r from-emerald-500/10 via-primary/10 to-primary/20 p-2.5 shadow-lg backdrop-blur-sm">
        <div className="h-14 w-14 shrink-0 overflow-hidden rounded-2xl bg-muted shadow-md">
          {data.cover ? (
            <img src={data.cover} alt={`Capa de ${data.name}`} className="h-full w-full object-cover" loading="lazy" />
          ) : (
            <Music2 className="m-auto h-6 w-6 text-emerald-400" />
          )}
        </div>

        <div className="min-w-0 flex-1">
          <p className="truncate text-[15px] font-bold leading-tight text-foreground">{data.name}</p>
          <a
            href={data.url}
            target="_blank"
            rel="noreferrer"
            className="mt-0.5 block truncate text-[13px] text-muted-foreground hover:underline"
          >
            {data.artist}
          </a>
        </div>

        <button
          type="button"
          onClick={togglePreview}
          aria-label={playing ? "Pausar prévia" : "Tocar prévia"}
          className="flex h-11 w-11 shrink-0 items-center justify-center rounded-full bg-emerald-500 text-black shadow-[0_0_18px_hsl(var(--primary)/0.35)] transition-transform active:scale-95"
        >
          {playing || embed ? <Pause className="h-5 w-5" /> : <Play className="h-5 w-5 translate-x-[1px]" />}
        </button>
      </div>

      {embed && (
        <iframe
          title={`Spotify - ${data.name}`}
          src={`https://open.spotify.com/embed/track/${data.id}`}
          width="100%"
          height="80"
          frameBorder="0"
          allow="encrypted-media"
          className="mt-2 block rounded-xl"
        />
      )}
    </div>
  );
});

