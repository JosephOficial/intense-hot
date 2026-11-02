import { useQuery, useMutation, useQueryClient } from "@tanstack/react-query";
import { useUser } from "@supabase/auth-helpers-react";
import { supabase } from "@/integrations/supabase/client";

// Streamer tables are accessed untyped until generated types catch up.
const db = supabase as any;

export type AccessType = "free" | "paid" | "subscription";
export type VideoStatus = "draft" | "pending" | "published" | "rejected" | "suspended";

export interface StreamerVideo {
  id: string;
  creator_id: string;
  title: string;
  description: string | null;
  video_path: string;
  thumbnail_url: string | null;
  category: string;
  duration_seconds: number;
  price_cents: number;
  access_type: AccessType;
  status: VideoStatus;
  is_featured: boolean;
  views_count: number;
  likes_count: number;
  saves_count: number;
  published_at: string | null;
  created_at: string;
  creator?: { full_name: string; avatar_url: string | null; username: string | null };
}

export const STREAMER_CATEGORIES = ["Casais", "Encontros", "Festas", "Bastidores", "Sensual", "Viagens", "Geral"];

export const formatPrice = (cents: number) =>
  new Intl.NumberFormat("pt-BR", { style: "currency", currency: "BRL" }).format(cents / 100);

export const formatDuration = (s: number) => {
  if (!s) return "";
  const m = Math.floor(s / 60);
  const sec = Math.floor(s % 60);
  return m >= 60 ? `${Math.floor(m / 60)}h${String(m % 60).padStart(2, "0")}` : `${m}:${String(sec).padStart(2, "0")}`;
};

async function attachCreators(videos: StreamerVideo[]) {
  const ids = [...new Set(videos.map((v) => v.creator_id))];
  if (!ids.length) return videos;
  const { data } = await supabase.from("profiles").select("user_id, full_name, avatar_url, username").in("user_id", ids);
  const map = new Map((data || []).map((p) => [p.user_id, p]));
  return videos.map((v) => ({ ...v, creator: map.get(v.creator_id) as StreamerVideo["creator"] }));
}

export function useStreamerCatalog() {
  return useQuery({
    queryKey: ["streamer", "catalog"],
    queryFn: async () => {
      const { data, error } = await db.from("streamer_videos").select("*").eq("status", "published").order("published_at", { ascending: false }).limit(300);
      if (error) throw error;
      return attachCreators(data as StreamerVideo[]);
    },
    staleTime: 30_000,
  });
}

export function useStreamerVideo(id?: string) {
  return useQuery({
    queryKey: ["streamer", "video", id],
    enabled: !!id,
    queryFn: async () => {
      const { data, error } = await db.from("streamer_videos").select("*").eq("id", id).maybeSingle();
      if (error) throw error;
      if (!data) return null;
      return (await attachCreators([data]))[0];
    },
  });
}

export function useMyStreamerState() {
  const user = useUser();
  return useQuery({
    queryKey: ["streamer", "me", user?.id],
    enabled: !!user?.id,
    queryFn: async () => {
      const [likes, saves, history, purchases, canPublish, sub] = await Promise.all([
        db.from("streamer_video_likes").select("video_id"),
        db.from("streamer_video_saves").select("video_id"),
        db.from("streamer_video_history").select("video_id, progress_seconds, completed, last_watched_at").order("last_watched_at", { ascending: false }).limit(50),
        db.from("streamer_video_purchases").select("video_id, payment_status"),
        db.rpc("can_publish_streamer", { _uid: user!.id }),
        db.rpc("streamer_has_subscription", { _uid: user!.id }),
      ]);
      return {
        liked: new Set<string>((likes.data || []).map((r: any) => r.video_id)),
        saved: new Set<string>((saves.data || []).map((r: any) => r.video_id)),
        history: (history.data || []) as { video_id: string; progress_seconds: number; completed: boolean; last_watched_at: string }[],
        purchases: new Map<string, string>((purchases.data || []).map((r: any) => [r.video_id, r.payment_status])),
        canPublish: !!canPublish.data,
        hasSubscription: !!sub.data,
      };
    },
  });
}

export function useToggleStreamer(kind: "like" | "save") {
  const qc = useQueryClient();
  const user = useUser();
  const table = kind === "like" ? "streamer_video_likes" : "streamer_video_saves";
  return useMutation({
    mutationFn: async ({ videoId, active }: { videoId: string; active: boolean }) => {
      if (active) {
        const { error } = await db.from(table).delete().eq("video_id", videoId).eq("user_id", user!.id);
        if (error) throw error;
      } else {
        const { error } = await db.from(table).insert({ video_id: videoId, user_id: user!.id });
        if (error) throw error;
      }
    },
    onSuccess: () => qc.invalidateQueries({ queryKey: ["streamer"] }),
  });
}

export async function getPlayableUrl(video: StreamerVideo) {
  const { data: allowed } = await db.rpc("streamer_can_watch", { _video_id: video.id });
  if (!allowed) return null;
  const { data, error } = await supabase.storage.from("streamer-videos").createSignedUrl(video.video_path, 3600);
  if (error) throw error;
  return data.signedUrl;
}

export async function registerView(videoId: string) {

const previewCache = new Map<string, Promise<string | null>>();
/** Preview uses the same database access check as full playback; locked videos get no preview. */
export function getPreviewUrl(video: StreamerVideo) {
  if (!previewCache.has(video.id)) previewCache.set(video.id, getPlayableUrl(video).catch(() => null));
  return previewCache.get(video.id)!;
}

export async function registerView(videoId: string) {
  await db.rpc("streamer_register_view", { _video_id: videoId });
}

export async function saveProgress(userId: string, videoId: string, progress: number, duration: number) {
  await db.from("streamer_video_history").upsert(
    { user_id: userId, video_id: videoId, progress_seconds: Math.floor(progress), completed: duration > 0 && progress / duration > 0.92, last_watched_at: new Date().toISOString() },
    { onConflict: "user_id,video_id" },
  );
}

export { db as streamerDb };
