import { memo, useMemo } from "react";
import { cn } from "@/lib/utils";
import { useMessageReactions } from "@/hooks/chat/useMessageReactions";
import type { MessageScope } from "@/hooks/chat/useMessageActions";
import { supabase } from "@/integrations/supabase/client";
import { useEffect, useState } from "react";

interface MessageReactionsProps {
  messageId: string;
  scope: MessageScope;
  alignEnd?: boolean;
}

/** Pill compacto com contagem por emoji. Clique alterna a reação do usuário. */
export const MessageReactions = memo(function MessageReactions({
  messageId,
  scope,
  alignEnd,
}: MessageReactionsProps) {
  const { reactions, toggleReaction } = useMessageReactions(messageId, scope);
  const [me, setMe] = useState<string | null>(null);

  useEffect(() => {
    supabase.auth.getUser().then(({ data }) => setMe(data.user?.id ?? null));
  }, []);

  const grouped = useMemo(() => {
    const map = new Map<string, { count: number; mine: boolean }>();
    for (const r of reactions) {
      const cur = map.get(r.emoji) || { count: 0, mine: false };
      cur.count += 1;
      if (me && r.user_id === me) cur.mine = true;
      map.set(r.emoji, cur);
    }
    return [...map.entries()];
  }, [reactions, me]);

  if (grouped.length === 0) return null;

  return (
    <div className={cn("flex flex-wrap gap-1 mt-1", alignEnd ? "justify-end" : "justify-start")}>
      {grouped.map(([emoji, { count, mine }]) => (
        <button
          key={emoji}
          onClick={() => toggleReaction(emoji)}
          className={cn(
            "inline-flex items-center gap-1 px-2 py-0.5 rounded-full text-xs border transition-colors",
            mine
              ? "bg-primary/20 border-primary/40 text-white"
              : "bg-black/30 border-white/10 text-white/90 hover:bg-black/40"
          )}
        >
          <span>{emoji}</span>
          <span className="text-[10px] opacity-80">{count}</span>
        </button>
      ))}
    </div>
  );
});
