import { memo, useState } from "react";
import { Play, ExternalLink, X } from "lucide-react";

const URL_RE = /(https?:\/\/[^\s]+)/gi;

function detectYouTube(url: string): string | null {
  const m = url.match(
    /(?:youtube\.com\/(?:watch\?v=|embed\/|shorts\/)|youtu\.be\/)([A-Za-z0-9_-]{11})/
  );
  return m ? m[1] : null;
}

function detectVimeo(url: string): string | null {
  const m = url.match(/vimeo\.com\/(?:video\/)?(\d+)/);
  return m ? m[1] : null;
}

const VideoEmbedModal = memo(function VideoEmbedModal({
  src,
  onClose,
}: {
  src: string;
  onClose: () => void;
}) {
  return (
    <div
      className="fixed inset-0 z-[100] bg-black/90 flex items-center justify-center p-4"
      onClick={onClose}
    >
      <button
        onClick={onClose}
        className="absolute top-4 right-4 text-white p-2 rounded-full bg-white/10 hover:bg-white/20"
      >
        <X className="h-5 w-5" />
      </button>
      <div
        className="relative w-full max-w-3xl aspect-video"
        onClick={(e) => e.stopPropagation()}
      >
        <iframe
          src={src}
          className="absolute inset-0 w-full h-full rounded-lg"
          allow="autoplay; encrypted-media; picture-in-picture"
          allowFullScreen
        />
      </div>
    </div>
  );
});

const LinkCard = memo(function LinkCard({
  url,
  thumb,
  title,
  embedSrc,
}: {
  url: string;
  thumb?: string;
  title?: string;
  embedSrc?: string;
}) {
  const [open, setOpen] = useState(false);
  const host = (() => {
    try {
      return new URL(url).hostname.replace(/^www\./, "");
    } catch {
      return url;
    }
  })();

  return (
    <>
      <div className="mt-2 rounded-lg overflow-hidden border border-white/10 bg-black/30 max-w-[280px]">
        {thumb && (
          <button
            onClick={() => (embedSrc ? setOpen(true) : window.open(url, "_blank"))}
            className="relative w-full block group"
          >
            <img
              src={thumb}
              alt={title || host}
              className="w-full h-40 object-cover"
              loading="lazy"
            />
            {embedSrc && (
              <span className="absolute inset-0 flex items-center justify-center bg-black/30 group-hover:bg-black/40 transition-colors">
                <span className="bg-red-600 rounded-full p-3 shadow-lg">
                  <Play className="h-6 w-6 text-white fill-white" />
                </span>
              </span>
            )}
          </button>
        )}
        <div className="px-3 py-2 flex items-center gap-2">
          <div className="flex-1 min-w-0">
            <p className="text-xs text-gray-300 truncate">{host}</p>
            {title && <p className="text-sm text-white truncate">{title}</p>}
          </div>
          <a
            href={url}
            target="_blank"
            rel="noopener noreferrer"
            className="text-gray-300 hover:text-white p-1"
            onClick={(e) => e.stopPropagation()}
            aria-label="Abrir no site"
          >
            <ExternalLink className="h-4 w-4" />
          </a>
        </div>
      </div>
      {open && embedSrc && <VideoEmbedModal src={embedSrc} onClose={() => setOpen(false)} />}
    </>
  );
});

export const LinkPreview = memo(function LinkPreview({ text }: { text: string }) {
  const match = text.match(URL_RE);
  if (!match || match.length === 0) return null;
  const url = match[0];

  const yt = detectYouTube(url);
  if (yt) {
    return (
      <LinkCard
        url={url}
        thumb={`https://i.ytimg.com/vi/${yt}/hqdefault.jpg`}
        title="Assistir vídeo"
        embedSrc={`https://www.youtube.com/embed/${yt}?autoplay=1`}
      />
    );
  }

  const vm = detectVimeo(url);
  if (vm) {
    return (
      <LinkCard
        url={url}
        thumb={`https://vumbnail.com/${vm}.jpg`}
        title="Assistir vídeo"
        embedSrc={`https://player.vimeo.com/video/${vm}?autoplay=1`}
      />
    );
  }

  // Genérico: só host
  return <LinkCard url={url} />;
});
