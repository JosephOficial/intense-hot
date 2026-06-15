import { useCallback, useEffect, useState } from "react";
import { supabase } from "@/integrations/supabase/client";
import type { MessageScope } from "./useMessageActions";

export interface ReactionRow {
  id: string;
  emoji: string;
  user_id: string;
}

/**
 * Gerencia reações de uma mensagem.
 * - Carrega reações existentes
 * - Toggle: add se não existir, remove se existir (mesma user+emoji)
 * - Realtime simples por refetch quando inserir/remover
 */
export function useMessageReactions(messageId: string, scope: MessageScope) {
  const [reactions, setReactions] = useState<ReactionRow[]>([]);

  const fetchReactions = useCallback(async () => {
    const { data } = await supabase
      .from("message_reactions" as any)
      .select("id, emoji, user_id")
      .eq("message_id", messageId)
      .eq("scope", scope);
    setReactions((data as any) || []);
  }, [messageId, scope]);

  useEffect(() => {
    fetchReactions();
  }, [fetchReactions]);

  const toggleReaction = useCallback(
    async (emoji: string) => {
      const { data: { user } } = await supabase.auth.getUser();
      if (!user) return;
      const existing = reactions.find((r) => r.user_id === user.id && r.emoji === emoji);
      if (existing) {
        await supabase.from("message_reactions" as any).delete().eq("id", existing.id);
      } else {
        await supabase.from("message_reactions" as any).insert({
          message_id: messageId,
          scope,
          user_id: user.id,
          emoji,
        });
      }
      fetchReactions();
    },
    [reactions, messageId, scope, fetchReactions]
  );

  return { reactions, toggleReaction, refresh: fetchReactions };
}
