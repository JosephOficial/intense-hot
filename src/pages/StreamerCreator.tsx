import { useNavigate, useParams } from "react-router-dom";
import { useQuery } from "@tanstack/react-query";
import { ArrowLeft, Eye, Film } from "lucide-react";
import { supabase } from "@/integrations/supabase/client";
import { useStreamerCatalog } from "@/hooks/useStreamer";
import { StreamerVideoCard } from "@/components/streamer/StreamerVideoCard";

export default function StreamerCreator() {
  const { id } = useParams();
  const navigate = useNavigate();
  const { data: catalog = [] } = useStreamerCatalog();
  const { data: profile } = useQuery({
    queryKey: ["streamer", "creator", id],
    enabled: !!id,
    queryFn: async () => (await supabase.from("profiles").select("full_name, avatar_url, bio, username").eq("user_id", id!).maybeSingle()).data,
  });
  const videos = catalog.filter((v) => v.creator_id === id);
  const views = videos.reduce((s, v) => s + v.views_count, 0);

  return (
    <div className="min-h-screen bg-background pb-16">
      <div className="relative h-40 bg-gradient-to-b from-primary/40 to-background">
        <button onClick={() => navigate(-1)} className="absolute left-3 top-3 rounded-full bg-black/50 p-2 text-white" aria-label="Voltar"><ArrowLeft className="h-5 w-5" /></button>
      </div>
      <div className="-mt-14 flex flex-col items-center px-4 text-center">
        <img src={profile?.avatar_url || "/placeholder.svg"} alt="" className="h-24 w-24 rounded-full border-4 border-primary object-cover" />
        <h1 className="mt-2 text-xl font-black">{profile?.full_name || "Criador"}</h1>
        {profile?.username && <p className="text-xs text-muted-foreground">@{profile.username}</p>}
        <div className="mt-2 flex gap-4 text-xs text-muted-foreground">
          <span className="flex items-center gap-1"><Film className="h-3 w-3" />{videos.length} vídeos</span>
          <span className="flex items-center gap-1"><Eye className="h-3 w-3" />{views} visualizações</span>
        </div>
        {profile?.bio && <p className="mt-2 max-w-md text-sm text-foreground/80">{profile.bio}</p>}
        <button onClick={() => navigate(`/perfil/${id}`)} className="mt-3 rounded-full bg-white/10 px-4 py-1.5 text-xs font-semibold">Ver perfil no app</button>
      </div>
      <div className="mx-auto mt-6 grid max-w-5xl grid-cols-2 gap-3 px-4 sm:grid-cols-4">
        {videos.map((v) => <StreamerVideoCard key={v.id} video={v} wide />)}
        {!videos.length && <p className="col-span-full py-10 text-center text-sm text-muted-foreground">Nenhum vídeo publicado.</p>}
      </div>
    </div>
  );
}
