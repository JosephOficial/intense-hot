import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import { useUser } from "@supabase/auth-helpers-react";
import { supabase } from "@/integrations/supabase/client";
import type { PartyEvent, PartyEventMedia, PartyEventNotice, PartyParticipant } from "@/types/parties";

const db = supabase as any;

export function usePartyEvents() {
  const user = useUser();
  return useQuery({
    queryKey: ["party-events", user?.id],
    queryFn: async (): Promise<PartyEvent[]> => {
      const { data: events, error } = await db
        .from("party_events")
        .select("*")
        .order("event_date", { ascending: true })
        .order("event_time", { ascending: true });
      if (error) throw error;
      if (!events?.length) return [];

      const eventIds = events.map((event: { id: string }) => event.id);
      const [{ data: media }, { data: notices }, { data: attendance }] = await Promise.all([
        db.from("party_event_media").select("*").in("event_id", eventIds).order("position"),
        db.from("party_event_notices").select("*").in("event_id", eventIds).order("created_at", { ascending: false }),
        db.from("party_event_participants").select("event_id,user_id").in("event_id", eventIds),
      ]);

      const userIds = [...new Set((attendance || []).map((row: { user_id: string }) => row.user_id))] as string[];
      const { data: profiles } = userIds.length
        ? await db.from("profiles").select("user_id,full_name,avatar_url").in("user_id", userIds)
        : { data: [] };
      const profileMap = new Map((profiles || []).map((profile: PartyParticipant) => [profile.user_id, profile]));

      return events.map((event: any) => {
        const eventAttendance = (attendance || []).filter((row: any) => row.event_id === event.id);
        return {
          ...event,
          media: (media || []).filter((item: PartyEventMedia) => item.event_id === event.id),
          notices: (notices || []).filter((notice: PartyEventNotice) => notice.event_id === event.id),
          participants: eventAttendance.map((row: { user_id: string }) => profileMap.get(row.user_id) || {
            user_id: row.user_id,
            full_name: "Participante",
            avatar_url: null,
          }),
          participant_count: eventAttendance.length,
          is_participating: eventAttendance.some((row: { user_id: string }) => row.user_id === user?.id),
        };
      });
    },
    enabled: Boolean(user?.id),
    staleTime: 30_000,
  });
}

export function useTogglePartyParticipation() {
  const user = useUser();
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: async ({ eventId, participating }: { eventId: string; participating: boolean }) => {
      if (!user?.id) throw new Error("Entre novamente para participar.");
      const query = db.from("party_event_participants");
      const { error } = participating
        ? await query.delete().eq("event_id", eventId).eq("user_id", user.id)
        : await query.insert({ event_id: eventId, user_id: user.id });
      if (error) throw error;
    },
    onSuccess: () => queryClient.invalidateQueries({ queryKey: ["party-events"] }),
  });
}

export interface PartyEventDraft {
  id?: string;
  title: string;
  address: string;
  event_date: string;
  event_time: string;
  description: string;
  is_featured: boolean;
  is_published: boolean;
  audio_url: string | null;
}

export function useSavePartyEvent() {
  const user = useUser();
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: async ({ event, media, notice }: {
      event: PartyEventDraft;
      media: Omit<PartyEventMedia, "id" | "event_id">[];
      notice: string;
    }) => {
      if (!user?.id) throw new Error("Sessão não encontrada.");
      const payload = { ...event, admin_id: user.id };
      const { id, ...values } = payload;
      const { data: saved, error } = id
        ? await db.from("party_events").update(values).eq("id", id).select().single()
        : await db.from("party_events").insert(values).select().single();
      if (error) throw error;

      const eventId = saved.id as string;
      const { error: clearMediaError } = await db.from("party_event_media").delete().eq("event_id", eventId);
      if (clearMediaError) throw clearMediaError;
      if (media.length) {
        const { error: mediaError } = await db.from("party_event_media").insert(
          media.map((item, position) => ({ ...item, event_id: eventId, position }))
        );
        if (mediaError) throw mediaError;
      }
      if (notice.trim()) {
        const { error: noticeError } = await db.from("party_event_notices").insert({
          event_id: eventId,
          admin_id: user.id,
          content: notice.trim(),
        });
        if (noticeError) throw noticeError;
      }
      return saved;
    },
    onSuccess: () => queryClient.invalidateQueries({ queryKey: ["party-events"] }),
  });
}

export function useDeletePartyEvent() {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: async (eventId: string) => {
      const { error } = await db.from("party_events").delete().eq("id", eventId);
      if (error) throw error;
    },
    onSuccess: () => queryClient.invalidateQueries({ queryKey: ["party-events"] }),
  });
}
