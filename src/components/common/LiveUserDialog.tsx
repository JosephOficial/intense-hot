import { useCallback, useEffect, useMemo, useRef, useState } from "react";
import { useNavigate } from "react-router-dom";
import { Dialog, DialogContent } from "@/components/ui/dialog";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Avatar, AvatarFallback, AvatarImage } from "@/components/ui/avatar";
import { ForwardMessageDialog } from "@/components/chat/ForwardMessageDialog";
import { buildLiveShareContent } from "@/components/chat/LiveSharePreview";
import type { Message } from "@/components/chat/types";
import { supabase } from "@/integrations/supabase/client";
import { toast } from "@/hooks/use-toast";
import {
  Eye,
  Gift,
  Share2,
  Send,
  Heart,
  User,
  MessageCircle,
  MessageCircleOff,
  X,
  Link2,
  Users,
} from "lucide-react";

export interface LiveUser {
  id: string;
  user_id: string | null;
  full_name: string;
  username: string | null;
  avatar_url: string | null;
  city: string | null;
  state: string | null;
}

interface LiveUserDialogProps {
  user: LiveUser | null;
  onOpenChange: (open: boolean) => void;
}

interface LiveComment {
  id: string;
  name: string;
  avatar?: string | null;
  text: string;
  mine?: boolean;
  gift?: string;
}

const GIFTS = [
  { id: "rose", emoji: "🌹", name: "Rosa" },
  { id: "kiss", emoji: "💋", name: "Beijo" },
  { id: "heart", emoji: "❤️", name: "Coração" },
  { id: "fire", emoji: "🔥", name: "Fogo" },
  { id: "champagne", emoji: "🍾", name: "Champanhe" },
  { id: "diamond", emoji: "💎", name: "Diamante" },
];

const FAKE_LINES = [
  "Boa noite pessoal 👋",
  "Que legal essa live!",
  "Manda um salve 🔥",
  "De onde vocês são?",
  "Tô adorando 😍",
  "Entrei agora",
  "Casal lindo demais ❤️",
  "Alguém de SP aqui?",
  "Melhor live de hoje 🙌",
  "Manda um beijo 💋",
  "Já mandei presente 🎁",
  "Chamei a galera pra assistir",
];

const FALLBACK_NAMES = [
  "MANGO",
  "Adriana",
  "Bruno",
  "Ju & Léo",
  "Celia",
  "Maurinho",
  "Ana & Rafa",
  "Diego",
  "Ísis",
  "Carlos",
];

export function LiveUserDialog({ user, onOpenChange }: LiveUserDialogProps) {
  const navigate = useNavigate();
  const [viewers, setViewers] = useState(0);
  const [likes, setLikes] = useState(0);
  const [comments, setComments] = useState<LiveComment[]>([]);
  const [hideComments, setHideComments] = useState(false);
  const [input, setInput] = useState("");
  const [giftOpen, setGiftOpen] = useState(false);
  const [shareOpen, setShareOpen] = useState(false);
  const [forwardOpen, setForwardOpen] = useState(false);
  const [floatingHearts, setFloatingHearts] = useState<{ id: number; x: number; y: number }[]>([]);
  const [audience, setAudience] = useState<{ name: string; avatar: string | null }[]>([]);
  const [myProfile, setMyProfile] = useState<{ name: string; avatar: string | null }>({
    name: "Você",
    avatar: null,
  });
  const listRef = useRef<HTMLDivElement>(null);
  const lastTapRef = useRef(0);
  const audienceRef = useRef<{ name: string; avatar: string | null }[]>([]);

  audienceRef.current = audience;

  // Espectadores simulados com fotos reais de perfis
  useEffect(() => {
    (async () => {
      const { data } = await supabase
        .from("profiles")
        .select("full_name, username, avatar_url")
        .not("avatar_url", "is", null)
        .limit(24);
      const list = (data || []).map((p: any) => ({
        name: p.username || p.full_name || "Visitante",
        avatar: p.avatar_url as string | null,
      }));
      setAudience(
        list.length
          ? list
          : FALLBACK_NAMES.map((n) => ({ name: n, avatar: null }))
      );
    })();
  }, []);

  useEffect(() => {
    if (!user) return;
    setViewers(12 + Math.floor(Math.random() * 180));
    setLikes(3 + Math.floor(Math.random() * 60));
    setComments([]);
    setHideComments(false);
    const t = setInterval(() => {
      setViewers((v) => Math.max(1, v + Math.floor(Math.random() * 7) - 3));
    }, 2500);
    const c = setInterval(() => {
      const pool = audienceRef.current.length
        ? audienceRef.current
        : FALLBACK_NAMES.map((n) => ({ name: n, avatar: null }));
      const who = pool[Math.floor(Math.random() * pool.length)];
      setComments((prev) =>
        [
          ...prev,
          {
            id: `${Date.now()}-${Math.random()}`,
            name: who.name,
            avatar: who.avatar,
            text: FAKE_LINES[Math.floor(Math.random() * FAKE_LINES.length)],
          },
        ].slice(-40)
      );
    }, 2600);
    return () => {
      clearInterval(t);
      clearInterval(c);
    };
  }, [user]);

  useEffect(() => {
    (async () => {
      const {
        data: { user: authUser },
      } = await supabase.auth.getUser();
      if (!authUser) return;
      const { data } = await supabase
        .from("profiles")
        .select("full_name, username, avatar_url")
        .eq("user_id", authUser.id)
        .maybeSingle();
      if (data)
        setMyProfile({
          name: data.username || data.full_name || "Você",
          avatar: data.avatar_url,
        });
    })();
  }, []);

  useEffect(() => {
    listRef.current?.scrollTo({ top: listRef.current.scrollHeight, behavior: "smooth" });
  }, [comments, hideComments]);

  const liveUrl = user?.user_id ? `${window.location.origin}/live/${user.user_id}` : "";

  const shareMessage = useMemo<Message | null>(() => {
    if (!user) return null;
    return {
      id: `live-${user.id}`,
      content: buildLiveShareContent({
        userId: user.user_id ?? "",
        name: user.username || user.full_name,
        avatar: user.avatar_url,
        location: [user.city, user.state].filter(Boolean).join(" - ") || null,
        url: liveUrl,
      }),
      sender: "",
      timestamp: new Date().toISOString(),
      type: "text",
    };
  }, [user, liveUrl]);

  const addHeart = useCallback((x: number, y: number) => {
    const id = Date.now() + Math.random();
    setFloatingHearts((h) => [...h, { id, x, y }]);
    setLikes((l) => l + 1);
    setTimeout(() => setFloatingHearts((h) => h.filter((i) => i.id !== id)), 1100);
  }, []);

  const handleStageTap = (e: React.MouseEvent<HTMLDivElement>) => {
    const now = Date.now();
    const rect = e.currentTarget.getBoundingClientRect();
    if (now - lastTapRef.current < 320) {
      addHeart(e.clientX - rect.left, e.clientY - rect.top);
      lastTapRef.current = 0;
      return;
    }
    lastTapRef.current = now;
  };

  const sendComment = () => {
    const text = input.trim();
    if (!text) return;
    setComments((prev) =>
      [
        ...prev,
        {
          id: `${Date.now()}`,
          name: myProfile.name,
          avatar: myProfile.avatar,
          text,
          mine: true,
        },
      ].slice(-40)
    );
    setInput("");
  };

  const sendGift = (g: (typeof GIFTS)[number]) => {
    setGiftOpen(false);
    setComments((prev) =>
      [
        ...prev,
        {
          id: `${Date.now()}`,
          name: myProfile.name,
          avatar: myProfile.avatar,
          text: `enviou ${g.name}`,
          mine: true,
          gift: g.emoji,
        },
      ].slice(-40)
    );
    toast({ title: `${g.emoji} Presente enviado!`, description: `Você enviou ${g.name}.` });
  };

  const shareExternal = async () => {
    if (!user) return;
    const label = user.username || user.full_name;
    const text = `🔴 ${label} está AO VIVO agora! Assista:`;
    try {
      if (navigator.share) {
        await navigator.share({ title: `${label} ao vivo`, text, url: liveUrl });
        setShareOpen(false);
        return;
      }
      await navigator.clipboard.writeText(`${text} ${liveUrl}`);
      toast({ title: "Link copiado!", description: "Cole em qualquer rede social." });
      setShareOpen(false);
    } catch {
      /* usuário cancelou */
    }
  };

  const copyLink = async () => {
    await navigator.clipboard.writeText(liveUrl);
    toast({ title: "Link copiado!", description: liveUrl });
    setShareOpen(false);
  };

  return (
    <>
      <Dialog open={!!user} onOpenChange={onOpenChange}>
        <DialogContent
          className="h-[100dvh] max-h-none w-screen max-w-none translate-x-0 translate-y-0 gap-0 overflow-hidden rounded-none border-0 bg-black p-0 text-white left-0 top-0 sm:rounded-none [&>button]:hidden"
        >
          {user && (
            <div className="relative h-full w-full overflow-hidden" onClick={handleStageTap}>
              {/* Fundo em tela cheia */}
              <img
                src={user.avatar_url || "/placeholder.svg"}
                alt={`Transmissão ao vivo de ${user.full_name}`}
                className="absolute inset-0 h-full w-full object-cover"
              />
              <div className="absolute inset-0 bg-gradient-to-b from-black/60 via-black/10 to-black/85" />

              {/* Corações do duplo toque */}
              {floatingHearts.map((h) => (
                <Heart
                  key={h.id}
                  className="pointer-events-none absolute h-16 w-16 animate-[fire-float_1.1s_ease-out_forwards] fill-primary text-primary"
                  style={{ left: h.x - 32, top: h.y - 32 }}
                />
              ))}

              {/* Topo */}
              <div className="absolute inset-x-0 top-0 flex items-center gap-2 px-3 pt-4">
                <button
                  onClick={(e) => {
                    e.stopPropagation();
                    onOpenChange(false);
                    if (user.user_id) navigate(`/perfil/${user.user_id}`);
                  }}
                  className="flex min-w-0 items-center gap-2 rounded-full bg-black/40 py-1 pl-1 pr-3 backdrop-blur-sm"
                >
                  <Avatar className="h-9 w-9 ring-2 ring-primary">
                    <AvatarImage src={user.avatar_url || ""} alt={user.full_name} />
                    <AvatarFallback>{user.full_name?.[0]?.toUpperCase()}</AvatarFallback>
                  </Avatar>
                  <div className="min-w-0 text-left">
                    <p className="truncate text-xs font-semibold">
                      {user.username || user.full_name}
                    </p>
                    <p className="truncate text-[10px] text-white/70">
                      {[user.city, user.state].filter(Boolean).join(" - ") || "Ao vivo agora"}
                    </p>
                  </div>
                </button>

                <Button
                  size="sm"
                  className="h-7 shrink-0 rounded-full px-3 text-[11px]"
                  onClick={(e) => {
                    e.stopPropagation();
                    onOpenChange(false);
                    if (user.user_id) navigate(`/chat/direct/${user.user_id}`);
                  }}
                >
                  <MessageCircle className="mr-1 h-3 w-3" /> Conversar
                </Button>

                <span className="ml-auto flex shrink-0 items-center gap-1 rounded-md bg-primary px-2 py-1 text-[10px] font-bold uppercase text-primary-foreground">
                  <span className="h-1.5 w-1.5 animate-pulse rounded-full bg-white" /> live
                </span>
                <span className="flex shrink-0 items-center gap-1 rounded-full bg-black/40 px-2 py-1 text-[11px] font-semibold text-white/90 backdrop-blur-sm">
                  <Eye className="h-3.5 w-3.5" /> {viewers}
                </span>
                <button
                  onClick={(e) => {
                    e.stopPropagation();
                    onOpenChange(false);
                  }}
                  aria-label="Fechar live"
                  className="shrink-0 rounded-full bg-black/50 p-1.5 text-white backdrop-blur-sm hover:bg-white/20"
                >
                  <X className="h-4 w-4" />
                </button>
              </div>

              {/* Espectadores com fotos redondas */}
              <div className="absolute inset-x-0 top-16 flex items-center gap-1.5 px-3">
                <div className="flex -space-x-2">
                  {audience.slice(0, 6).map((a, i) => (
                    <Avatar key={`${a.name}-${i}`} className="h-6 w-6 ring-2 ring-black/60">
                      <AvatarImage src={a.avatar || ""} alt={a.name} />
                      <AvatarFallback className="text-[9px]">
                        {a.name[0]?.toUpperCase()}
                      </AvatarFallback>
                    </Avatar>
                  ))}
                </div>
                <span className="flex items-center gap-1 rounded-full bg-black/40 px-2 py-0.5 text-[10px] text-white/80 backdrop-blur-sm">
                  <Users className="h-3 w-3" /> assistindo
                </span>
              </div>

              {/* Ações laterais estilo TikTok */}
              <div
                className="absolute bottom-32 right-3 flex flex-col items-center gap-4"
                onClick={(e) => e.stopPropagation()}
              >
                <button
                  onClick={() => setLikes((l) => l + 1)}
                  className="flex flex-col items-center text-white"
                  aria-label="Curtir"
                >
                  <span className="rounded-full bg-black/40 p-3 backdrop-blur-sm">
                    <Heart className="h-6 w-6 text-primary" />
                  </span>
                  <span className="mt-1 text-[11px] font-semibold">{likes}</span>
                </button>
                <button
                  onClick={() => setGiftOpen((v) => !v)}
                  className="flex flex-col items-center text-white"
                  aria-label="Enviar presente"
                >
                  <span className="rounded-full bg-black/40 p-3 backdrop-blur-sm">
                    <Gift className="h-6 w-6 text-primary" />
                  </span>
                  <span className="mt-1 text-[11px]">Presente</span>
                </button>
                <button
                  onClick={() => setShareOpen(true)}
                  className="flex flex-col items-center text-white"
                  aria-label="Compartilhar live"
                >
                  <span className="rounded-full bg-black/40 p-3 backdrop-blur-sm">
                    <Share2 className="h-6 w-6" />
                  </span>
                  <span className="mt-1 text-[11px]">Enviar</span>
                </button>
                <button
                  onClick={() => setHideComments((v) => !v)}
                  className="flex flex-col items-center text-white"
                  aria-label={hideComments ? "Mostrar comentários" : "Ocultar comentários"}
                >
                  <span className="rounded-full bg-black/40 p-3 backdrop-blur-sm">
                    {hideComments ? (
                      <MessageCircle className="h-6 w-6" />
                    ) : (
                      <MessageCircleOff className="h-6 w-6" />
                    )}
                  </span>
                  <span className="mt-1 text-[11px]">{hideComments ? "Mostrar" : "Ocultar"}</span>
                </button>
                <button
                  onClick={() => {
                    onOpenChange(false);
                    if (user.user_id) navigate(`/perfil/${user.user_id}`);
                  }}
                  className="flex flex-col items-center text-white"
                  aria-label="Ver perfil"
                >
                  <span className="rounded-full bg-black/40 p-3 backdrop-blur-sm">
                    <User className="h-6 w-6" />
                  </span>
                  <span className="mt-1 text-[11px]">Perfil</span>
                </button>
              </div>

              {/* Comentários sobrepostos */}
              {!hideComments && (
                <div
                  ref={listRef}
                  className="absolute bottom-16 left-0 max-h-[38vh] w-[68%] space-y-2 overflow-y-auto px-3 pb-2"
                  onClick={(e) => e.stopPropagation()}
                >
                  {comments.map((c) => (
                    <div key={c.id} className="flex items-start gap-2">
                      <Avatar className="h-7 w-7">
                        <AvatarImage src={c.avatar || ""} />
                        <AvatarFallback>{c.name[0]?.toUpperCase()}</AvatarFallback>
                      </Avatar>
                      <div className="min-w-0 rounded-2xl bg-black/40 px-3 py-1.5 backdrop-blur-sm">
                        <p className="text-[11px] font-semibold text-white/70">{c.name}</p>
                        <p className="break-words text-sm text-white">
                          {c.gift && <span className="mr-1">{c.gift}</span>}
                          {c.text}
                        </p>
                      </div>
                    </div>
                  ))}
                </div>
              )}

              {/* Presentes */}
              {giftOpen && (
                <div
                  className="absolute inset-x-0 bottom-14 grid grid-cols-6 gap-1 bg-black/60 px-3 py-2 backdrop-blur-sm"
                  onClick={(e) => e.stopPropagation()}
                >
                  {GIFTS.map((g) => (
                    <button
                      key={g.id}
                      onClick={() => sendGift(g)}
                      className="flex flex-col items-center rounded-lg py-1.5 hover:bg-white/10"
                      aria-label={`Enviar ${g.name}`}
                    >
                      <span className="text-xl">{g.emoji}</span>
                      <span className="text-[9px] text-white/60">{g.name}</span>
                    </button>
                  ))}
                </div>
              )}

              {/* Menu de compartilhamento */}
              {shareOpen && (
                <div
                  className="absolute inset-0 z-20 flex items-end bg-black/60"
                  onClick={(e) => {
                    e.stopPropagation();
                    setShareOpen(false);
                  }}
                >
                  <div
                    className="w-full space-y-2 rounded-t-3xl bg-neutral-900 p-4 pb-6"
                    onClick={(e) => e.stopPropagation()}
                  >
                    <p className="mb-2 text-center text-sm font-semibold">Compartilhar live</p>
                    <button
                      onClick={() => {
                        setShareOpen(false);
                        setForwardOpen(true);
                      }}
                      className="flex w-full items-center gap-3 rounded-xl bg-white/5 p-3 text-left hover:bg-white/10"
                    >
                      <Send className="h-5 w-5 text-primary" />
                      <span className="text-sm">Enviar no app (conversa, sala ou grupo)</span>
                    </button>
                    <button
                      onClick={shareExternal}
                      className="flex w-full items-center gap-3 rounded-xl bg-white/5 p-3 text-left hover:bg-white/10"
                    >
                      <Share2 className="h-5 w-5 text-primary" />
                      <span className="text-sm">Compartilhar em outras redes</span>
                    </button>
                    <button
                      onClick={copyLink}
                      className="flex w-full items-center gap-3 rounded-xl bg-white/5 p-3 text-left hover:bg-white/10"
                    >
                      <Link2 className="h-5 w-5 text-primary" />
                      <span className="text-sm">Copiar link da live</span>
                    </button>
                  </div>
                </div>
              )}

              {/* Barra inferior */}
              <div
                className="absolute inset-x-0 bottom-0 flex items-center gap-2 px-3 pb-4 pt-2"
                onClick={(e) => e.stopPropagation()}
              >
                <Input
                  value={input}
                  onChange={(e) => setInput(e.target.value)}
                  onKeyDown={(e) => e.key === "Enter" && sendComment()}
                  placeholder="Adicionar um comentário"
                  className="h-10 flex-1 rounded-full border-white/20 bg-black/50 text-sm text-white backdrop-blur-sm placeholder:text-white/50"
                />
                <button
                  onClick={sendComment}
                  aria-label="Enviar comentário"
                  className="rounded-full bg-black/50 p-2.5 text-white backdrop-blur-sm hover:bg-white/10"
                >
                  <Send className="h-5 w-5" />
                </button>
              </div>
            </div>
          )}
        </DialogContent>
      </Dialog>

      <ForwardMessageDialog
        message={shareMessage}
        open={forwardOpen}
        onClose={() => setForwardOpen(false)}
      />
    </>
  );
}
