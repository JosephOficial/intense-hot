import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import { useUser } from "@supabase/auth-helpers-react";
import { supabase } from "@/integrations/supabase/client";

export const BR_REGIONS = [
  "Todas", "São Paulo", "Rio de Janeiro", "Minas Gerais", "Paraná",
  "Rio Grande do Sul", "Santa Catarina", "Bahia", "Pernambuco",
  "Ceará", "Distrito Federal", "Goiás", "Espírito Santo", "Amazonas", "Pará", "Outra",
];

export interface ShopProduct {
  id: string;
  shop_id: string;
  photo_url: string | null;
  title: string;
  description: string | null;
  price_cents: number;
  position: number;
}

export interface Shop {
  id: string;
  owner_id: string;
  name: string;
  description: string | null;
  thumbnail_url: string | null;
  address: string | null;
  region: string;
  city: string | null;
  status: "pending" | "approved" | "rejected";
  rejection_reason: string | null;
  created_at: string;
  updated_at: string;
  products?: ShopProduct[];
}

// List approved shops (or filter)
export function useShopsList(region: string = "Todas") {
  return useQuery({
    queryKey: ["shops", "list", region],
    queryFn: async () => {
      let q = supabase
        .from("user_shops" as any)
        .select("*, products:user_shop_products(*)")
        .eq("status", "approved")
        .order("created_at", { ascending: false });
      if (region && region !== "Todas") q = q.eq("region", region);
      const { data, error } = await q;
      if (error) throw error;
      return (data as any as Shop[]) ?? [];
    },
    staleTime: 60_000,
  });
}

export function useMyShop() {
  const user = useUser();
  return useQuery({
    queryKey: ["shops", "mine", user?.id],
    enabled: !!user?.id,
    queryFn: async () => {
      const { data, error } = await supabase
        .from("user_shops" as any)
        .select("*, products:user_shop_products(*)")
        .eq("owner_id", user!.id)
        .maybeSingle();
      if (error) throw error;
      return (data as any as Shop) ?? null;
    },
    staleTime: 30_000,
  });
}

export function useAdminPendingShops(enabled: boolean) {
  return useQuery({
    queryKey: ["shops", "admin", "pending"],
    enabled,
    queryFn: async () => {
      const { data, error } = await supabase
        .from("user_shops" as any)
        .select("*, products:user_shop_products(*)")
        .in("status", ["pending"])
        .order("created_at", { ascending: true });
      if (error) throw error;
      return (data as any as Shop[]) ?? [];
    },
    staleTime: 15_000,
  });
}

export function useReviewShop() {
  const qc = useQueryClient();
  return useMutation({
    mutationFn: async ({ shopId, approve, reason }: { shopId: string; approve: boolean; reason?: string }) => {
      const { error } = await supabase
        .from("user_shops" as any)
        .update({
          status: approve ? "approved" : "rejected",
          rejection_reason: approve ? null : (reason ?? "Não informado"),
        } as any)
        .eq("id", shopId);
      if (error) throw error;
    },
    onSuccess: () => {
      qc.invalidateQueries({ queryKey: ["shops"] });
    },
  });
}

async function uploadShopImage(userId: string, file: File, kind: "thumb" | "product", idx?: number) {
  const ext = file.name.split(".").pop() || "jpg";
  const path = `shops/${userId}/${kind}-${idx ?? 0}-${Date.now()}.${ext}`;
  const { error } = await supabase.storage.from("user-content").upload(path, file, { upsert: true, cacheControl: "3600" });
  if (error) throw error;
  const { data } = supabase.storage.from("user-content").getPublicUrl(path);
  return data.publicUrl;
}

export interface ShopFormValues {
  name: string;
  description: string;
  address: string;
  region: string;
  city: string;
  thumbnailFile: File | null;
  thumbnailExistingUrl?: string | null;
  products: Array<{
    id?: string;
    title: string;
    description: string;
    priceReais: string;
    photoFile: File | null;
    photoExistingUrl?: string | null;
  }>;
}

export function useSubmitShop() {
  const user = useUser();
  const qc = useQueryClient();
  return useMutation({
    mutationFn: async (values: ShopFormValues) => {
      if (!user?.id) throw new Error("Não autenticado");

      let thumbUrl: string | null = values.thumbnailExistingUrl ?? null;
      if (values.thumbnailFile) {
        thumbUrl = await uploadShopImage(user.id, values.thumbnailFile, "thumb");
      }

      // Upsert shop
      const { data: existing } = await supabase
        .from("user_shops" as any)
        .select("id")
        .eq("owner_id", user.id)
        .maybeSingle();

      let shopId: string;
      if (existing && (existing as any).id) {
        shopId = (existing as any).id;
        const { error } = await supabase
          .from("user_shops" as any)
          .update({
            name: values.name,
            description: values.description || null,
            address: values.address || null,
            region: values.region,
            city: values.city || null,
            thumbnail_url: thumbUrl,
          } as any)
          .eq("id", shopId);
        if (error) throw error;
      } else {
        const { data, error } = await supabase
          .from("user_shops" as any)
          .insert({
            owner_id: user.id,
            name: values.name,
            description: values.description || null,
            address: values.address || null,
            region: values.region,
            city: values.city || null,
            thumbnail_url: thumbUrl,
          } as any)
          .select("id")
          .single();
        if (error) throw error;
        shopId = (data as any).id;
      }

      // Replace products
      await supabase.from("user_shop_products" as any).delete().eq("shop_id", shopId);

      const products = values.products.slice(0, 3);
      for (let i = 0; i < products.length; i++) {
        const p = products[i];
        if (!p.title.trim()) continue;
        let photoUrl: string | null = p.photoExistingUrl ?? null;
        if (p.photoFile) photoUrl = await uploadShopImage(user.id, p.photoFile, "product", i + 1);
        const price = Math.round(parseFloat((p.priceReais || "0").replace(",", ".")) * 100) || 0;
        const { error } = await supabase.from("user_shop_products" as any).insert({
          shop_id: shopId,
          title: p.title,
          description: p.description || null,
          price_cents: price,
          position: i + 1,
          photo_url: photoUrl,
        } as any);
        if (error) throw error;
      }

      return shopId;
    },
    onSuccess: () => {
      qc.invalidateQueries({ queryKey: ["shops"] });
    },
  });
}
