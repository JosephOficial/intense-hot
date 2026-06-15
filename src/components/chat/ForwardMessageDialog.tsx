import { useEffect, useState, useMemo } from "react";
import { Dialog, DialogContent, DialogHeader, DialogTitle } from "@/components/ui/dialog";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Avatar, AvatarFallback, AvatarImage } from "@/components/ui/avatar";
import { Check, Search, Send, Users, MessageCircle, Hash } from "lucide-react";
import { supabase } from "@/integrations/supabase/client";
import { Message } from "./types";
import { useMessageActions, MessageScope } from "@/hooks/chat/useMessageActions";
import { DEFAULT_ROOMS } from "@/data/defaultRooms";

interface ForwardItem {
  scope: MessageScope;
  id: string;
  name: string;
  avatar?: string | null;
}

interface ForwardMessageDialogProps {
  message: Message | null;
  open: boolean;
  onClose: () => void;
}

export function ForwardMessageDialog({ message, open, onClose }: ForwardMessageDialogProps) {
  const [items, setItems] = useState<ForwardItem[]>([]);
  const [selected, setSelected] = useState<Set<string>>(new Set());
  const [query, setQuery] = useState("");
  const [loading, setLoading] = useState(false);
  const { forwardMessage } = useMessageActions("direct");

  useEffect(() => {
    if (!open) return;
    setSelected(new Set());
    setQuery("");
    (async () => {
      setLoading(true);
      try {
        const { data: { user } } = await supabase.auth.getUser();
        if (!user) return;

        // DMs recentes
        const { data: dms } = await supabase
          .from("direct_messages")
          .select("sender_id,receiver_id,profile_data,created_at")
          .or(`sender_id.eq.${user.id},receiver_id.eq.${user.id}`)
          .order("created_at", { ascending: false })
          .limit(50);

        const dmMap = new Map<string, ForwardItem>();
        (dms || []).forEach((d: any) => {
          const otherId = d.sender_id === user.id ? d.receiver_id : d.sender_id;
          if (!dmMap.has(otherId)) {
            const p = d.profile_data || {};
            dmMap.set(otherId, {
              scope: "direct",
              id: otherId,
              name: p.full_name || p.username || "Conversa",
              avatar: p.avatar_url,
            });
          }
        });

        const missing = [...dmMap.values()].filter((i) => i.name === "Conversa").map((i) => i.id);
        if (missing.length) {
          const { data: profs } = await supabase
            .from("profiles")
            .select("user_id, full_name, username, avatar_url")
            .in("user_id", missing);
          (profs || []).forEach((p: any) => {
            const it = dmMap.get(p.user_id);
            if (it) {
              it.name = p.full_name || p.username || "Usuário";
              it.avatar = p.avatar_url;
            }
          });
        }

        // Salas padrão do app (Geral, Casais, Meninas, Hot)
        const defaultRoomItems: ForwardItem[] = DEFAULT_ROOMS.map((r) => ({
          scope: "room",
          id: r.groupId,
          name: r.groupName,
          avatar: r.image,
        }));

        // Salas criadas por usuários (onde sou membro)
        const { data: roomMemberships } = await supabase
          .from("room_members")
          .select("room_id, user_rooms(id, name, image_url)")
          .eq("user_id", user.id);
        const customRooms: ForwardItem[] = (roomMemberships || [])
          .map((r: any) => r.user_rooms)
          .filter(Boolean)
          .map((r: any) => ({ scope: "room", id: r.id, name: r.name, avatar: r.image_url }));

        // Grupos
        const { data: groupMemberships } = await supabase
          .from("group_members")
          .select("group_id, user_groups(id, name, image_url)")
          .eq("user_id", user.id);
        const groups: ForwardItem[] = (groupMemberships || [])
          .map((g: any) => g.user_groups)
          .filter(Boolean)
          .map((g: any) => ({ scope: "group", id: g.id, name: g.name, avatar: g.image_url }));

        setItems([...dmMap.values(), ...defaultRoomItems, ...customRooms, ...groups]);
      } finally {
        setLoading(false);
      }
    })();
  }, [open]);

  const filtered = useMemo(() => {
    const q = query.toLowerCase();
    if (!q) return items;
    return items.filter((i) => i.name.toLowerCase().includes(q));
  }, [items, query]);

  const toggle = (key: string) =>
    setSelected((s) => {
      const ns = new Set(s);
      ns.has(key) ? ns.delete(key) : ns.add(key);
      return ns;
    });

  const handleSend = async () => {
    if (!message || selected.size === 0) return;
    const targets = items
      .filter((i) => selected.has(`${i.scope}:${i.id}`))
      .map((i) => ({ scope: i.scope, id: i.id }));
    await forwardMessage(message, targets);
    onClose();
  };

  const ScopeIcon = ({ s }: { s: MessageScope }) =>
    s === "direct" ? <MessageCircle className="h-3 w-3" /> :
    s === "group" ? <Users className="h-3 w-3" /> :
    <Hash className="h-3 w-3" />;

  return (
    <Dialog open={open} onOpenChange={(o) => !o && onClose()}>
      <DialogContent className="max-w-md bg-dark border-gray-800">
        <DialogHeader>
          <DialogTitle className="text-white">Encaminhar para...</DialogTitle>
        </DialogHeader>
        <div className="relative">
          <Search className="absolute left-3 top-1/2 -translate-y-1/2 h-4 w-4 text-gray-400" />
          <Input
            value={query}
            onChange={(e) => setQuery(e.target.value)}
            placeholder="Buscar conversa, sala ou grupo"
            className="pl-9 bg-white/5 border-gray-800 text-white"
          />
        </div>
        <div className="max-h-80 overflow-y-auto space-y-1">
          {loading && <p className="text-center text-sm text-gray-400 py-4">Carregando...</p>}
          {!loading && filtered.length === 0 && (
            <p className="text-center text-sm text-gray-400 py-4">Nenhum destino encontrado</p>
          )}
          {filtered.map((i) => {
            const key = `${i.scope}:${i.id}`;
            const isSel = selected.has(key);
            return (
              <button
                key={key}
                onClick={() => toggle(key)}
                className={`w-full flex items-center gap-3 p-2 rounded-lg hover:bg-white/5 ${
                  isSel ? "bg-primary/20" : ""
                }`}
              >
                <Avatar className="h-10 w-10">
                  <AvatarImage src={i.avatar || ""} />
                  <AvatarFallback>{i.name[0]?.toUpperCase()}</AvatarFallback>
                </Avatar>
                <div className="flex-1 text-left min-w-0">
                  <p className="text-sm text-white truncate">{i.name}</p>
                  <p className="text-xs text-gray-400 flex items-center gap-1">
                    <ScopeIcon s={i.scope} />
                    {i.scope === "direct" ? "Conversa" : i.scope === "group" ? "Grupo" : "Sala"}
                  </p>
                </div>
                {isSel && <Check className="h-5 w-5 text-primary" />}
              </button>
            );
          })}
        </div>
        <Button onClick={handleSend} disabled={selected.size === 0} className="w-full">
          <Send className="h-4 w-4 mr-2" />
          Encaminhar ({selected.size})
        </Button>
      </DialogContent>
    </Dialog>
  );
}
