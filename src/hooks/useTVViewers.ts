import { useState, useEffect, useRef, useCallback } from "react";
import { supabase } from "@/integrations/supabase/client";

interface TVViewer {
  id: string;
  user_id: string;
  avatar_url: string | null;
  full_name: string | null;
}

const HEARTBEAT_INTERVAL = 30000; // 30s

export function useTVViewers() {
  const [viewers, setViewers] = useState<TVViewer[]>([]);
  const recordId = useRef<string | null>(null);
  const heartbeatRef = useRef<ReturnType<typeof setInterval> | null>(null);

  const fetchViewers = useCallback(async () => {
    try {
      const twoMinAgo = new Date(Date.now() - 2 * 60 * 1000).toISOString();
      const { data } = await (supabase as any)
        .from("tv_viewers")
        .select("id, user_id, avatar_url, full_name")
        .gte("last_seen_at", twoMinAgo)
        .order("last_seen_at", { ascending: false })
        .limit(50);
      if (data) setViewers(data);
    } catch {}
  }, []);

  const registerPresence = useCallback(async () => {
    try {
      const { data: { user } } = await supabase.auth.getUser();
      if (!user) return;

      // Get profile info
      const { data: profile } = await supabase
        .from("profiles")
        .select("avatar_url, full_name")
        .eq("user_id", user.id)
        .maybeSingle();

      // Upsert viewer record
      const { data } = await (supabase as any).from("tv_viewers").upsert({
        user_id: user.id,
        avatar_url: profile?.avatar_url || null,
        full_name: profile?.full_name || null,
        last_seen_at: new Date().toISOString(),
      }, { onConflict: "user_id" }).select("id").single();

      if (data) recordId.current = data.id;
    } catch {}
  }, []);

  const removePresence = useCallback(async () => {
    try {
      const { data: { user } } = await supabase.auth.getUser();
      if (user) {
        await (supabase as any).from("tv_viewers").delete().eq("user_id", user.id);
      }
    } catch {}
  }, []);

  useEffect(() => {
    registerPresence();
    fetchViewers();

    // Heartbeat
    heartbeatRef.current = setInterval(async () => {
      try {
        const { data: { user } } = await supabase.auth.getUser();
        if (user) {
          await (supabase as any).from("tv_viewers")
            .update({ last_seen_at: new Date().toISOString() })
            .eq("user_id", user.id);
        }
      } catch {}
      fetchViewers();
    }, HEARTBEAT_INTERVAL);

    // Realtime subscription
    const channel = supabase.channel("tv_viewers_changes")
      .on("postgres_changes", { event: "*", schema: "public", table: "tv_viewers" }, () => {
        fetchViewers();
      })
      .subscribe();

    return () => {
      if (heartbeatRef.current) clearInterval(heartbeatRef.current);
      supabase.removeChannel(channel);
      removePresence();
    };
  }, []);

  return { viewers };
}
