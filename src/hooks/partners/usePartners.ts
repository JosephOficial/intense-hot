import { useQuery, useMutation, useQueryClient } from "@tanstack/react-query";
import { supabase } from "@/integrations/supabase/client";

export interface OutraRede {
  nome: string;
  url: string;
}

export interface Partner {
  id: string;
  nome: string;
  descricao: string | null;
  foto: string | null;
  instagram: string | null;
  tiktok: string | null;
  youtube: string | null;
  facebook: string | null;
  x_twitter: string | null;
  kwai: string | null;
  outras_redes: OutraRede[];
  ordem: number;
  ativo: boolean;
  created_at: string;
  updated_at: string;
}

export function usePartners(includeInactive = false) {
  return useQuery({
    queryKey: ["partners", includeInactive],
    queryFn: async (): Promise<Partner[]> => {
      let q = supabase.from("partners" as any).select("*").order("ordem", { ascending: true });
      if (!includeInactive) q = q.eq("ativo", true);
      const { data, error } = await q;
      if (error) throw error;
      return (data as any[])?.map((p) => ({
        ...p,
        outras_redes: Array.isArray(p.outras_redes) ? p.outras_redes : [],
      })) as Partner[];
    },
    staleTime: 60_000,
  });
}

export function useUpsertPartner() {
  const qc = useQueryClient();
  return useMutation({
    mutationFn: async (partner: Partial<Partner> & { id?: string }) => {
      if (partner.id) {
        const { error } = await supabase.from("partners" as any).update(partner as any).eq("id", partner.id);
        if (error) throw error;
      } else {
        const { error } = await supabase.from("partners" as any).insert(partner as any);
        if (error) throw error;
      }
    },
    onSuccess: () => qc.invalidateQueries({ queryKey: ["partners"] }),
  });
}

export function useDeletePartner() {
  const qc = useQueryClient();
  return useMutation({
    mutationFn: async (id: string) => {
      const { error } = await supabase.from("partners" as any).delete().eq("id", id);
      if (error) throw error;
    },
    onSuccess: () => qc.invalidateQueries({ queryKey: ["partners"] }),
  });
}

export function useReorderPartners() {
  const qc = useQueryClient();
  return useMutation({
    mutationFn: async (items: { id: string; ordem: number }[]) => {
      await Promise.all(
        items.map((i) => supabase.from("partners" as any).update({ ordem: i.ordem }).eq("id", i.id))
      );
    },
    onSuccess: () => qc.invalidateQueries({ queryKey: ["partners"] }),
  });
}
