import { useEffect, useRef, useState } from "react";
import { Dialog, DialogContent } from "@/components/ui/dialog";
import { Input } from "@/components/ui/input";
import { Avatar, AvatarFallback, AvatarImage } from "@/components/ui/avatar";
import { supabase } from "@/integrations/supabase/client";
import { Eye, Heart, Send, X } from "lucide-react";
import type { AdminLiveShow } from "@/hooks/useAdminLive";

const FAKE_LINES = [
  "Boa noite pessoal 👋",
  "Que live boa 🔥",
  "Tô adorando 😍",
  "De onde vocês são?",
  "Entrei agora",
  "Manda um salve!",
  "Melhor live de hoje 🙌",
  "Chamei a galera pra assistir",
];

interface Comment {
  id: string;
  name: string;
  avatar?: string | null;
  text: string;
  mine?: boolean;
}

export function AdminLivePlayer({
  show,
  open,
  onOpenChange,
}: {
  show: AdminLiveShow | null;
  open: boolean;
  onOpenChange: (open: boolean) => void;
}) {
  const [index, setIndex] = useState(0);
  const [viewers, setViewers] = useState(0);
  const [likes, setLikes] = useState(0);
  const [comments, setComments] = useState<Comment[]>([]);
  const [input, setInput] = useState("");
  const [audience, setAudience] = useState<{ name: string; avatar: string | null }[]>([]);
  const listRef = useRef<HTMLDivElement>(null);
  const audienceRef = useRef(audience);
  audienceRef.current = audience;

  const media = show?.media ?? [];
  const current = media[index] ?? null;

  useEffect(() => {
    if (!open) return;
    (async () => {
      const { data } = await supabase
        .from("profiles")
        .select("full_name, username, avatar_url")
        .not("avatar_url", "is", null)
        .limit(20);
      setAudience(
        (data || []).map((p: any) => ({
          name: p.username || p.full_name || "Visitante",
          avatar: p.avatar_url as string | null,
        }))
      );
    })();
  }, [open]);

  useEffect(() => {
    if (!open) return;
    setIndex(0);
    setComments([]);
    setViewers(20 + Math.floor(Math.random() * 200));
    setLikes(5 + Math.floor(Math.random() * 80));
    const v = setInterval(
      () => setViewers((n) => Math.max(1, n + Math.floor(Math.random() * 7) - 3)),
      2500
    );
    const c = setInterval(() => {
      const pool = audienceRef.current;
      const who = pool.length
        ? pool[Math.floor(Math.random() * pool.length)]
        : { name: "Visitante", avatar: null };
      setComments((prev) =>
        [
          ...prev,
          {
            id: `${Date.now()}-${Math.random()}`,
            name: who.name,
            avatar: who.avatar,
            text: FAKE_LINES[Math.floor(Math.random() * FAKE_LINES.length)],
          },
        ].slice(-30)
      );
    }, 2800);
    return () => {
      clearInterval(v);
      clearInterval(c);
    };
  }, [open]);

  // Avança automaticamente nas fotos (vídeos avançam no onEnded)
  useEffect(() => {
    if (!open || !current || current.type !== "image" || media.length === 0) return;
    const t = setTimeout(
      () => setIndex((i) => (i + 1) % media.length),
      (show?.slide_seconds ?? 8) * 1000
    );
    return () => clearTimeout(t);
  }, [open, current, media.length, index, show?.slide_seconds]);

  useEffect(() => {
    listRef.current?.scrollTo({ top: listRef.current.scrollHeight, behavior: "smooth" });
  }, [comments]);

  const send = () => {
    const text = input.trim();
    if (!text) return;
    setComments((prev) =>
      [...prev, { id: `${Date.now()}`, name: "Você", text, mine: true }].slice(-30)
    );
    setInput("");
  };

  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent className="left-0 top-0 h-[100dvh] max-h-none w-screen max-w-none translate-x-0 translate-y-0 gap-0 overflow-hidden rounded-none border-0 bg-black p-0 text-white sm:rounded-none [&>button]:hidden">
        <div className="relative h-full w-full overflow-hidden">
          {current?.type === "video" ? (
            <video
              key={current.url}
              src={current.url}
              autoPlay
              playsInline
              controls={false}
              onEnded={() => setIndex((i) => (i + 1) % media.length)}
              className="absolute inset-0 h-full w-full object-cover"
            />
          ) : (
            <img
              key={current?.url || "empty"}
              src={current?.url || "/placeholder.svg"}
              alt={show?.title || "Live"}
              className="absolute inset-0 h-full w-full object-cover"
            />
          )}
          <div className="absolute inset-0 bg-gradient-to-b from-black/60 via-transparent to-black/85" />

          {/* Topo */}
          <div className="absolute inset-x-0 top-0 flex items-center gap-2 px-3 pt-4">
            <span className="truncate rounded-full bg-black/40 px-3 py-1.5 text-xs font-semibold backdrop-blur-sm">
              {show?.title || "Live do ADM"}
            </span>
            <span className="ml-auto flex items-center gap-1 rounded-md bg-primary px-2 py-1 text-[10px] font-bold uppercase text-primary-foreground">
              <span className="h-1.5 w-1.5 animate-pulse rounded-full bg-white" /> live
            </span>
            <span className="flex items-center gap-1 rounded-full bg-black/40 px-2 py-1 text-[11px] font-semibold backdrop-blur-sm">
              <Eye className="h-3.5 w-3.5" /> {viewers}
            </span>
            <button
              onClick={() => onOpenChange(false)}
              aria-label="Fechar live"
              className="rounded-full bg-black/50 p-1.5 backdrop-blur-sm hover:bg-white/20"
            >
              <X className="h-4 w-4" />
            </button>
          </div>

          {/* Progresso dos itens */}
          {media.length > 1 && (
            <div className="absolute inset-x-3 top-14 flex gap-1">
              {media.map((m, i) => (
                <span
                  key={m.id}
                  className={`h-0.5 flex-1 rounded-full ${i <= index ? "bg-primary" : "bg-white/25"}`}
                />
              ))}
            </div>
          )}

          {/* Curtir */}
          <div className="absolute bottom-32 right-3 flex flex-col items-center gap-4">
            <button
              onClick={() => setLikes((l) => l + 1)}
              className="flex flex-col items-center"
              aria-label="Curtir"
            >
              <span className="rounded-full bg-black/40 p-3 backdrop-blur-sm">
                <Heart className="h-6 w-6 text-primary" />
              </span>
              <span className="mt-1 text-[11px] font-semibold">{likes}</span>
            </button>
          </div>

          {/* Comentários */}
          <div
            ref={listRef}
            className="absolute inset-x-3 bottom-20 max-h-[38%] space-y-2 overflow-y-auto pr-16 [scrollbar-width:none]"
          >
            {comments.map((c) => (
              <div key={c.id} className="flex items-start gap-2">
                <Avatar className="h-6 w-6">
                  <AvatarImage src={c.avatar || ""} alt={c.name} />
                  <AvatarFallback className="text-[9px]">
                    {c.name[0]?.toUpperCase()}
                  </AvatarFallback>
                </Avatar>
                <p className="rounded-2xl bg-black/40 px-2.5 py-1 text-[11px] backdrop-blur-sm">
                  <span className="font-semibold text-primary">{c.name}</span>{" "}
                  <span className="text-white/90">{c.text}</span>
                </p>
              </div>
            ))}
          </div>

          {/* Campo de comentário */}
          <div className="absolute inset-x-3 bottom-4 flex items-center gap-2">
            <Input
              value={input}
              onChange={(e) => setInput(e.target.value)}
              onKeyDown={(e) => e.key === "Enter" && send()}
              placeholder="Comentar..."
              className="h-10 rounded-full border-white/20 bg-black/50 text-sm text-white placeholder:text-white/50"
            />
            <button
              onClick={send}
              aria-label="Enviar comentário"
              className="rounded-full bg-primary p-2.5 text-primary-foreground"
            >
              <Send className="h-4 w-4" />
            </button>
          </div>
        </div>
      </DialogContent>
    </Dialog>
  );
}
