import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import { supabase } from "@/integrations/supabase/client";
import { SWING_HOUSES } from "@/data/swingHouses";
import type { SwingHouse } from "@/types/swing";

interface HouseRow {
  id: string;
  name: string;
  location: string;
  description: string | null;
  image_url: string;
  rating: number | string | null;
  is_published: boolean;
  swing_house_events: EventRow[] | null;
}

interface EventRow {
  id: string;
  title: string;
  event_date: string;
  event_time: string;
  description: string | null;
  price: string | null;
  highlight: string | null;
}

export type HouseInput = Pick<HouseRow, "name" | "location" | "description" | "image_url" | "is_published"> & { id?: string; rating: number | null };
export type EventInput = Omit<EventRow, "id"> & { id?: string; house_id: string };

// As tabelas ainda não estão nos tipos gerados do Supabase.
// eslint-disable-next-line @typescript-eslint/no-explicit-any
const db = supabase as any;
const KEY = ["swing-houses"];

const toHouse = (row: HouseRow): SwingHouse => ({
  id: row.id,
  name: row.name,
  location: row.location,
  description: row.description ?? undefined,
  imageUrl: row.image_url,
  rating: row.rating === null ? undefined : Number(row.rating),
  isPublished: row.is_published,
  featuredEvents: (row.swing_house_events ?? []).map((event) => ({
    id: event.id,
    title: event.title,
    date: event.event_date.split("-").reverse().join("/"),
    time: event.event_time.slice(0, 5),
    description: event.description ?? "",
    price: event.price ?? undefined,
    highlight: event.highlight ?? undefined,
  })),
});

/** `editable` fica falso enquanto as tabelas não existirem no banco: a tela mostra a lista fixa. */
export function useSwingHouses() {
  return useQuery({
    queryKey: KEY,
    queryFn: async (): Promise<{ houses: SwingHouse[]; editable: boolean }> => {
      const { data, error } = await db.from("swing_houses").select("*, swing_house_events(*)").order("created_at").order("name");
      if (error) {
        if (["42P01", "PGRST205"].includes(error.code)) return { houses: SWING_HOUSES, editable: false };
        throw error;
      }
      return { houses: (data as HouseRow[]).map(toHouse), editable: true };
    },
  });
}

function useSwingMutation<T>(mutationFn: (input: T) => Promise<void>) {
  const queryClient = useQueryClient();
  return useMutation({ mutationFn, onSuccess: () => queryClient.invalidateQueries({ queryKey: KEY }) });
}

async function save(table: string, { id, ...values }: { id?: string }) {
  // select().single(): sem permissão o banco não devolve linha, e isso precisa virar erro.
  const query = id ? db.from(table).update(values).eq("id", id) : db.from(table).insert(values);
  const { error } = await query.select("id").single();
  if (error) throw error;
}

async function remove(table: string, id: string) {
  const { error } = await db.from(table).delete().eq("id", id).select("id").single();
  if (error) throw error;
}

export const useSaveSwingHouse = () => useSwingMutation((house: HouseInput) => save("swing_houses", house));
export const useDeleteSwingHouse = () => useSwingMutation((id: string) => remove("swing_houses", id));
export const useSaveSwingEvent = () => useSwingMutation((event: EventInput) => save("swing_house_events", event));
export const useDeleteSwingEvent = () => useSwingMutation((id: string) => remove("swing_house_events", id));

export async function uploadHouseImage(file: File) {
  const extension = file.name.split(".").pop()?.toLowerCase() || "jpg";
  const path = `swing-houses/${Date.now()}-${crypto.randomUUID()}.${extension}`;
  const { error } = await supabase.storage.from("user-content").upload(path, file, { contentType: file.type });
  if (error) throw error;
  return supabase.storage.from("user-content").getPublicUrl(path).data.publicUrl;
}
