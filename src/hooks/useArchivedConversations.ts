import { useEffect, useState, useCallback } from "react";
import { supabase } from "@/integrations/supabase/client";
import { useToast } from "@/components/ui/use-toast";

export function useArchivedConversations() {
  const [archived, setArchived] = useState<Set<string>>(new Set());
  const [loading, setLoading] = useState(true);
  const { toast } = useToast();

  const fetchArchived = useCallback(async () => {
    const { data: { user } } = await supabase.auth.getUser();
    if (!user) {
      setLoading(false);
      return;
    }
    const { data, error } = await supabase
      .from("archived_conversations")
      .select("other_user_id")
      .eq("user_id", user.id);
    if (!error && data) {
      setArchived(new Set(data.map((r: any) => r.other_user_id)));
    }
    setLoading(false);
  }, []);

  useEffect(() => {
    fetchArchived();
  }, [fetchArchived]);

  const archive = useCallback(async (otherUserId: string) => {
    const { data: { user } } = await supabase.auth.getUser();
    if (!user) return;
    const { error } = await supabase
      .from("archived_conversations")
      .insert({ user_id: user.id, other_user_id: otherUserId });
    if (error) {
      toast({ title: "Erro", description: "Falha ao arquivar conversa", variant: "destructive" });
      return;
    }
    setArchived((prev) => new Set(prev).add(otherUserId));
    toast({ title: "Conversa arquivada" });
  }, [toast]);

  const unarchive = useCallback(async (otherUserId: string) => {
    const { data: { user } } = await supabase.auth.getUser();
    if (!user) return;
    const { error } = await supabase
      .from("archived_conversations")
      .delete()
      .eq("user_id", user.id)
      .eq("other_user_id", otherUserId);
    if (error) {
      toast({ title: "Erro", description: "Falha ao desarquivar conversa", variant: "destructive" });
      return;
    }
    setArchived((prev) => {
      const next = new Set(prev);
      next.delete(otherUserId);
      return next;
    });
    toast({ title: "Conversa desarquivada" });
  }, [toast]);

  return { archived, loading, archive, unarchive, isArchived: (id: string) => archived.has(id) };
}
