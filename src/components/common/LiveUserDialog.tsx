import { useEffect, useMemo, useRef, useState } from "react";
import { useNavigate } from "react-router-dom";
import { Dialog, DialogContent } from "@/components/ui/dialog";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Avatar, AvatarFallback, AvatarImage } from "@/components/ui/avatar";
import { ForwardMessageDialog } from "@/components/chat/ForwardMessageDialog";
import type { Message } from "@/components/chat/types";
import { supabase } from "@/integrations/supabase/client";
import { toast } from "@/hooks/use-toast";
import {
  Eye,
  X,
  Gift,
  Share2,
  Send,
  Heart,
  User,
  MessageCircle,
  MessageCircleOff,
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

const FAKE_NAMES = ["MANGO", "Adriana", "Bruno", "Ju & Léo", "Celia", "Maurinho"];
const FAKE_LINES = [
  "Boa noite pessoal 👋",
  "Que legal essa live!",
  "Manda um salve 🔥",
  "De onde vocês são?",
  "Tô adorando 😍",
  "Entrei agora",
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
  const [myProfile, setMyProfile] = useState<{ name: string; avatar: string | null }>({
    name: "Você",
    avatar: null,
  });
  const listRef = useRef<HTMLDivElement>(null);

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
      setComments((prev) =>
        [
          ...prev,
          {
            id: `${Date.now()}-${Math.random()}`,
            name: FAKE_NAMES[Math.floor(Math.random() * FAKE_NAMES.length)],
            text: FAKE_LINES[Math.floor(Math.random() * FAKE_LINES.length)],
          },
        ].slice(-40)
      );
    }, 4000);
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

  const shareMessage = useMemo<Message | null>(() => {
    if (!user) return null;
    const label = user.username || user.full_name;
    return {
      id: `live-${user.id}`,
      content: `🔴 ${label} está AO VIVO agora! Entre e assista: ${window.location.origin}/perfil/${user.user_id ?? ""}`,
      sender: "",
      timestamp: new Date().toISOString(),
      type: "text",
    };
  }, [user]);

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

  return (
    <>
      <Dialog open={!!user} onOpenChange={onOpenChange}>
        <DialogContent
          hideCloseButton
          className="max-w-sm gap-0 overflow-hidden border-white/10 bg-[#12081c] p-0 text-white"
        >
          {user && (
            <div className="flex h-[86vh] max-h-[720px] flex-col">
              {/* Topo */}
              <div className="flex items-center gap-2 px-3 py-2.5">
                <button
                  onClick={() => {
                    onOpenChange(false);
                    if (user.user_id) navigate(`/perfil/${user.user_id}`);
                  }}
                  className="flex min-w-0 items-center gap-2"
                >
                  <Avatar className="h-9 w-9 ring-2 ring-primary">
                    <AvatarImage src={user.avatar_url || ""} alt={user.full_name} />
                    <AvatarFallback>{user.full_name?.[0]?.toUpperCase()}</AvatarFallback>
                  </Avatar>
                  <div className="min-w-0 text-left">
                    <p className="truncate text-xs font-semibold">
                      {user.username || user.full_name}
                    </p>
                    <p className="truncate text-[10px] text-white/60">
                      {[user.city, user.state].filter(Boolean).join(" - ") || "Ao vivo agora"}
                    </p>
                  </div>
                </button>

                <Button
                  size="sm"
                  className="h-7 shrink-0 rounded-full px-3 text-[11px]"
                  onClick={() => {
                    onOpenChange(false);
                    if (user.user_id) navigate(`/chat/direct/${user.user_id}`);
                  }}
                >
                  <MessageCircle className="mr-1 h-3 w-3" /> Conversar
                </Button>

                <span className="ml-auto flex shrink-0 items-center gap-1 rounded-md bg-primary px-2 py-1 text-[10px] font-bold uppercase text-primary-foreground">
                  <span className="h-1.5 w-1.5 animate-pulse rounded-full bg-white" /> live
                </span>
                <span className="flex shrink-0 items-center gap-1 text-[11px] font-semibold text-white/80">
                  <Eye className="h-3.5 w-3.5" /> {viewers}
                </span>
                <button
                  onClick={() => onOpenChange(false)}
                  aria-label="Fechar transmissão"
                  className="shrink-0 rounded-full p-1 text-white/80 hover:bg-white/10"
                >
                  <X className="h-5 w-5" />
                </button>
              </div>

              {/* Vídeo / imagem */}
              <div className="relative bg-black">
                <img
                  src={user.avatar_url || "/placeholder.svg"}
                  alt={`Transmissão ao vivo de ${user.full_name}`}
                  className="h-[42vh] max-h-[340px] w-full object-cover"
                />
                <button
                  onClick={() => setLikes((l) => l + 1)}
                  className="absolute bottom-3 right-3 flex items-center gap-1 rounded-full bg-black/60 px-3 py-1.5 text-xs font-semibold"
                  aria-label="Curtir"
                >
                  <Heart className="h-4 w-4 text-primary" /> {likes}
                </button>
              </div>

              {/* Comentários */}
              <div ref={listRef} className="flex-1 space-y-3 overflow-y-auto px-3 py-3">
                {hideComments ? (
                  <p className="pt-6 text-center text-xs text-white/40">
                    Comentários ocultos
                  </p>
                ) : (
                  comments.map((c) => (
                    <div key={c.id} className="flex items-start gap-2">
                      <Avatar className="h-7 w-7">
                        <AvatarImage src={c.avatar || ""} />
                        <AvatarFallback>{c.name[0]?.toUpperCase()}</AvatarFallback>
                      </Avatar>
                      <div className="min-w-0">
                        <p className="text-[11px] font-semibold text-white/70">{c.name}</p>
                        <p className="break-words text-sm text-white">
                          {c.gift && <span className="mr-1">{c.gift}</span>}
                          {c.text}
                        </p>
                      </div>
                    </div>
                  ))
                )}
              </div>

              {/* Presentes */}
              {giftOpen && (
                <div className="grid grid-cols-6 gap-1 border-t border-white/10 px-3 py-2">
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

              {/* Barra inferior */}
              <div className="flex items-center gap-2 border-t border-white/10 px-3 py-2">
                <Input
                  value={input}
                  onChange={(e) => setInput(e.target.value)}
                  onKeyDown={(e) => e.key === "Enter" && sendComment()}
                  placeholder="Adicionar um comentário"
                  className="h-9 flex-1 rounded-full border-white/10 bg-white/5 text-sm text-white placeholder:text-white/40"
                />
                <button
                  onClick={sendComment}
                  aria-label="Enviar comentário"
                  className="rounded-full p-2 text-white/80 hover:bg-white/10"
                >
                  <Send className="h-5 w-5" />
                </button>
                <button
                  onClick={() => setHideComments((v) => !v)}
                  aria-label={hideComments ? "Mostrar comentários" : "Ocultar comentários"}
                  className="rounded-full p-2 text-white/80 hover:bg-white/10"
                >
                  {hideComments ? (
                    <MessageCircle className="h-5 w-5" />
                  ) : (
                    <MessageCircleOff className="h-5 w-5" />
                  )}
                </button>
                <button
                  onClick={() => setGiftOpen((v) => !v)}
                  aria-label="Enviar presente"
                  className="rounded-full p-2 text-primary hover:bg-white/10"
                >
                  <Gift className="h-5 w-5" />
                </button>
                <button
                  onClick={() => setShareOpen(true)}
                  aria-label="Compartilhar live"
                  className="rounded-full p-2 text-white/80 hover:bg-white/10"
                >
                  <Share2 className="h-5 w-5" />
                </button>
                <button
                  onClick={() => {
                    onOpenChange(false);
                    if (user.user_id) navigate(`/perfil/${user.user_id}`);
                  }}
                  aria-label="Ver perfil"
                  className="rounded-full p-2 text-white/80 hover:bg-white/10"
                >
                  <User className="h-5 w-5" />
                </button>
              </div>
            </div>
          )}
        </DialogContent>
      </Dialog>

      <ForwardMessageDialog
        message={shareMessage}
        open={shareOpen}
        onClose={() => setShareOpen(false)}
      />
    </>
  );
}
