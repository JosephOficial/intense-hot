import { useMemo, useState } from "react";
import { useNavigate } from "react-router-dom";
import { Clapperboard, Eye, Loader2, Play } from "lucide-react";
import { Header } from "@/components/Header";
import { BottomNav } from "@/components/BottomNav";
import { Button } from "@/components/ui/button";
import { AccessBadge } from "@/components/streamer/StreamerVideoCard";
import { formatDuration, useStreamerCatalog } from "@/hooks/useStreamer";

type Sort = "recentes" | "vistos";

/** Vitrine vertical dos vídeos publicados na Streamer. Quem pode assistir é decidido na página do vídeo. */
export default function Explorar() {
  const navigate = useNavigate();
  const { data: videos = [], isLoading, error } = useStreamerCatalog();
  const [sort, setSort] = useState<Sort>("recentes");
  const sorted = useMemo(
    () => (sort === "vistos" ? [...videos].sort((a, b) => b.views_count - a.views_count) : videos),
    [videos, sort],
  );

  return (
    <div className="min-h-screen bg-dark pb-28 pt-20">
      <Header title="Hot Vídeos" />
      <main className="mx-auto w-full max-w-3xl px-4">
        {isLoading && <div className="flex min-h-64 items-center justify-center"><Loader2 className="h-7 w-7 animate-spin text-primary" /></div>}

        {error && <p className="py-16 text-center text-sm text-gray-300">Não foi possível carregar os vídeos. Tente novamente em instantes.</p>}

        {!isLoading && !error && videos.length === 0 && (
          <div className="flex min-h-64 flex-col items-center justify-center gap-3 rounded-lg border border-dashed border-gray-700 p-6 text-center">
            <Clapperboard className="h-10 w-10 text-primary" />
            <p className="text-sm text-gray-300">Ainda não há vídeos publicados.</p>
            <Button onClick={() => navigate("/streamer")}>Conhecer a Streamer</Button>
          </div>
        )}

        {sorted.length > 0 && (
          <>
            <div className="mb-4 flex gap-2">
              {([["recentes", "Mais recentes"], ["vistos", "Mais vistos"]] as const).map(([key, label]) => (
                <Button key={key} size="sm" variant={sort === key ? "default" : "outline"} aria-pressed={sort === key} onClick={() => setSort(key)}>{label}</Button>
              ))}
            </div>
            <div className="grid grid-cols-2 gap-3 sm:grid-cols-3">
              {sorted.map((video) => (
                <button
                  key={video.id}
                  type="button"
                  onClick={() => navigate(`/streamer/video/${video.id}`)}
                  aria-label={`Abrir ${video.title}`}
                  className="group relative aspect-[9/14] overflow-hidden rounded-lg bg-dark-lighter text-left"
                >
                  {video.thumbnail_url
                    ? <img src={video.thumbnail_url} alt="" loading="lazy" className="h-full w-full object-cover transition-transform duration-300 group-hover:scale-105" />
                    : <Play className="absolute left-1/2 top-1/2 h-10 w-10 -translate-x-1/2 -translate-y-1/2 text-primary" />}
                  <span className="absolute inset-0 bg-gradient-to-t from-black/90 via-black/10 to-transparent" />
                  <span className="absolute left-2 top-2"><AccessBadge video={video} /></span>
                  <span className="absolute inset-x-0 bottom-0 space-y-1 p-2.5">
                    <span className="line-clamp-2 text-sm font-semibold leading-tight text-white">{video.title}</span>
                    <span className="block truncate text-xs text-gray-300">{video.creator?.full_name || "Criador"}</span>
                    <span className="flex items-center gap-2 text-xs text-gray-300">
                      <span className="flex items-center gap-1"><Eye className="h-3.5 w-3.5" />{video.views_count.toLocaleString("pt-BR")}</span>
                      {video.duration_seconds > 0 && <span>{formatDuration(video.duration_seconds)}</span>}
                    </span>
                  </span>
                </button>
              ))}
            </div>
          </>
        )}
      </main>
      <BottomNav />
    </div>
  );
}
