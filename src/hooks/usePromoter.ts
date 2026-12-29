import { useQuery, useMutation, useQueryClient } from "@tanstack/react-query";
import { supabase } from "@/integrations/supabase/client";
import { useUser } from "@supabase/auth-helpers-react";

const db = supabase as any;
const BUCKET = "promoter-media";

export const PEPPER_PACKAGES = [
  { id: "p10", peppers: 10, cents: 1000 },
  { id: "p30", peppers: 30, cents: 2700 },
  { id: "p60", peppers: 60, cents: 5000 },
  { id: "p120", peppers: 120, cents: 9000 },
  { id: "p300", peppers: 300, cents: 21000 },
  { id: "p500", peppers: 500, cents: 32500 },
] as const;

/** Limites do destaque de mensagem; os mesmos de highlight_message() no banco. */
export const HIGHLIGHT_MIN = 100;
export const HIGHLIGHT_MAX = 10000;

export interface PromoterMedia {
  id: string;
  promoter_id: string;
  media_type: "photo" | "video";
  title: string | null;
  file_path: string;
  preview_path: string;
  price_peppers: number;
  created_at: string;
  previewUrl?: string;
}

export function useIsPromoter(userId?: string) {
  return useQuery({
    queryKey: ["is-promoter", userId],
    enabled: !!userId,
    queryFn: async () => {
      const { data } = await db.from("promoter_permissions").select("user_id").eq("user_id", userId).maybeSingle();
      return !!data;
    },
  });
}

export function useSetPromoter() {
  const qc = useQueryClient();
  const user = useUser();
  return useMutation({
    mutationFn: async ({ userId, grant }: { userId: string; grant: boolean }) => {
      const q = grant
        ? db.from("promoter_permissions").insert({ user_id: userId, granted_by: user?.id })
        : db.from("promoter_permissions").delete().eq("user_id", userId);
      const { error } = await q;
      if (error) throw error;
    },
    onSuccess: (_d, v) => qc.invalidateQueries({ queryKey: ["is-promoter", v.userId] }),
  });
}

export function useWallet() {
  const user = useUser();
  return useQuery({
    queryKey: ["pepper-wallet", user?.id],
    enabled: !!user,
    queryFn: async () => {
      const { data } = await db.from("pepper_wallets").select("balance, earned_total").eq("user_id", user!.id).maybeSingle();
      return { balance: data?.balance ?? 0, earned: data?.earned_total ?? 0 };
    },
  });
}

export function usePromoterMedia(promoterId?: string) {
  const user = useUser();
  return useQuery({
    queryKey: ["promoter-media", promoterId, user?.id],
    enabled: !!promoterId,
    queryFn: async () => {
      const { data, error } = await db.from("promoter_media").select("*").eq("promoter_id", promoterId).order("created_at", { ascending: false });
      if (error) throw error;
      const items = (data ?? []) as PromoterMedia[];
      if (items.length) {
        const { data: signed } = await supabase.storage.from(BUCKET).createSignedUrls(items.map((m) => m.preview_path), 3600);
        signed?.forEach((s, i) => (items[i].previewUrl = s.signedUrl ?? undefined));
      }
      const { data: bought } = await db.from("promoter_media_purchases").select("media_id").eq("user_id", user!.id);
      const owned = new Set<string>((bought ?? []).map((b: any) => b.media_id));
      return items.map((m) => ({ ...m, owned: owned.has(m.id) || m.promoter_id === user?.id }));
    },
  });
}

export async function getFullMediaUrl(path: string) {
  const { data, error } = await supabase.storage.from(BUCKET).createSignedUrl(path, 600);
  if (error) throw new Error("Sem acesso a este conteúdo");
  return data.signedUrl;
}

export function useBuyMedia() {
  const qc = useQueryClient();
  return useMutation({
    mutationFn: async (mediaId: string) => {
      const { error } = await db.rpc("buy_promoter_media", { _media_id: mediaId });
      if (error) throw error;
    },
    onSuccess: () => {
      qc.invalidateQueries({ queryKey: ["promoter-media"] });
      qc.invalidateQueries({ queryKey: ["pepper-wallet"] });
    },
  });
}

export function useBuyPackage() {
  const qc = useQueryClient();
  return useMutation({
    mutationFn: async (packageId: string) => {
      const { error } = await db.rpc("buy_pepper_package", { _package_id: packageId });
      if (error) throw error;
    },
    onSuccess: () => qc.invalidateQueries({ queryKey: ["pepper-wallet"] }),
  });
}

export function usePublishMedia() {
  const qc = useQueryClient();
  const user = useUser();
  return useMutation({
    mutationFn: async (p: { file: Blob; preview: Blob; type: "photo" | "video"; ext: string; title: string; price: number }) => {
      const id = `${Date.now()}-${crypto.randomUUID()}`;
      const full = `${user!.id}/full/${id}.${p.ext}`;
      const prev = `${user!.id}/preview/${id}.${p.type === "video" ? "webm" : "jpg"}`;
      const up1 = await supabase.storage.from(BUCKET).upload(full, p.file, { contentType: p.file.type || undefined });
      if (up1.error) throw up1.error;
      const up2 = await supabase.storage.from(BUCKET).upload(prev, p.preview, { contentType: p.preview.type });
      if (up2.error) throw up2.error;
      const { error } = await db.from("promoter_media").insert({
        promoter_id: user!.id, media_type: p.type, title: p.title || null, file_path: full, preview_path: prev, price_peppers: p.price,
      });
      if (error) throw error;
    },
    onSuccess: () => qc.invalidateQueries({ queryKey: ["promoter-media"] }),
  });
}

export function useDeleteMedia() {
  const qc = useQueryClient();
  return useMutation({
    mutationFn: async (m: PromoterMedia) => {
      const { error } = await db.from("promoter_media").delete().eq("id", m.id);
      if (error) throw error;
      await supabase.storage.from(BUCKET).remove([m.file_path, m.preview_path]);
    },
    onSuccess: () => qc.invalidateQueries({ queryKey: ["promoter-media"] }),
  });
}

export const PROMOTER_REDIRECT_KEY = "intense:after-signup-redirect";
export const promoterLink = (userId: string) => `${window.location.origin}/p/${userId}`;
