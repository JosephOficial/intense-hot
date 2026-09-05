import { useQuery, useMutation, useQueryClient } from "@tanstack/react-query";
import { supabase } from "@/integrations/supabase/client";

export type AdminLiveMediaType = "image" | "video";

export interface AdminLiveMedia {
  id: string;
  type: AdminLiveMediaType;
  url: string;
}

export interface AdminLiveShow {
  id: string;
  admin_id: string;
  title: string;
  media: AdminLiveMedia[];
  starts_at: string | null;
  ends_at: string | null;
  is_enabled: boolean;
  slide_seconds: number;
}

function normalize(row: any): AdminLiveShow {
  return {
    id: row.id,
    admin_id: row.admin_id,
    title: row.title ?? "Live do ADM",
    media: Array.isArray(row.media) ? (row.media as AdminLiveMedia[]) : [],
    starts_at: row.starts_at,
    ends_at: row.ends_at,
    is_enabled: !!row.is_enabled,
    slide_seconds: row.slide_seconds ?? 8,
  };
}

export function isAdminLiveOnAir(show?: AdminLiveShow | null) {
  if (!show || !show.is_enabled || show.media.length === 0) return false;
  const now = Date.now();
  if (show.starts_at && now < new Date(show.starts_at).getTime()) return false;
  if (show.ends_at && now > new Date(show.ends_at).getTime()) return false;
  return true;
}

/** Transmissão do ADM atualmente configurada (a mais recente). */
export function useAdminLiveShow() {
  return useQuery({
    queryKey: ["admin-live-show"],
    queryFn: async (): Promise<AdminLiveShow | null> => {
      const { data, error } = await (supabase as any)
        .from("admin_live_shows")
        .select("*")
        .order("updated_at", { ascending: false })
        .limit(1)
        .maybeSingle();
      if (error) throw error;
      return data ? normalize(data) : null;
    },
    staleTime: 20_000,
    refetchInterval: 30_000,
  });
}

export function useSaveAdminLiveShow() {
  const qc = useQueryClient();
  return useMutation({
    mutationFn: async (payload: Partial<AdminLiveShow> & { id?: string }) => {
      const {
        data: { user },
      } = await supabase.auth.getUser();
      if (!user) throw new Error("Não autenticado");

      const body: Record<string, unknown> = {
        title: payload.title ?? "Live do ADM",
        media: payload.media ?? [],
        starts_at: payload.starts_at ?? null,
        ends_at: payload.ends_at ?? null,
        is_enabled: payload.is_enabled ?? true,
        slide_seconds: payload.slide_seconds ?? 8,
      };

      if (payload.id) {
        const { error } = await (supabase as any)
          .from("admin_live_shows")
          .update(body)
          .eq("id", payload.id);
        if (error) throw error;
        return payload.id;
      }

      const { data, error } = await (supabase as any)
        .from("admin_live_shows")
        .insert({ ...body, admin_id: user.id })
        .select("id")
        .single();
      if (error) throw error;
      return data.id as string;
    },
    onSuccess: () => {
      qc.invalidateQueries({ queryKey: ["admin-live-show"] });
    },
  });
}
