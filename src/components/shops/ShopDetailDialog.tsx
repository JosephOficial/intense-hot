import { Dialog, DialogContent, DialogHeader, DialogTitle } from "@/components/ui/dialog";
import { MapPin, Store } from "lucide-react";
import { useMemo } from "react";
import type { Shop } from "@/hooks/shops/useShops";
import CircularGallery from "./CircularGallery";

interface Props {
  shop: Shop | null;
  open: boolean;
  onOpenChange: (o: boolean) => void;
}

function formatPrice(cents: number) {
  return (cents / 100).toLocaleString("pt-BR", { style: "currency", currency: "BRL" });
}

export function ShopDetailDialog({ shop, open, onOpenChange }: Props) {
  const products = useMemo(
    () => (shop ? [...(shop.products ?? [])].sort((a, b) => a.position - b.position) : []),
    [shop]
  );

  const galleryItems = useMemo(
    () =>
      products
        .filter((p) => !!p.photo_url)
        .map((p) => ({
          image: p.photo_url as string,
          text: `${p.title} · ${formatPrice(p.price_cents)}`,
        })),
    [products]
  );

  if (!shop) return null;

  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent className="max-w-lg max-h-[85vh] overflow-y-auto">
        <DialogHeader>
          <DialogTitle className="flex items-center gap-2">
            <Store className="h-5 w-5 text-primary" />
            {shop.name}
          </DialogTitle>
        </DialogHeader>

        {shop.thumbnail_url && (
          <div className="w-full aspect-video overflow-hidden rounded-lg">
            <img src={shop.thumbnail_url} alt={shop.name} className="w-full h-full object-cover" />
          </div>
        )}

        {shop.description && (
          <p className="text-sm text-muted-foreground whitespace-pre-wrap">{shop.description}</p>
        )}

        <div className="flex items-center gap-2 text-xs text-muted-foreground">
          <MapPin className="h-4 w-4" />
          <span>
            {shop.address ? `${shop.address} · ` : ""}
            {shop.city ? `${shop.city} · ` : ""}
            {shop.region}
          </span>
        </div>

        {products.length > 0 && (
          <div className="space-y-3">
            <h4 className="text-sm font-semibold">Produtos</h4>

            {galleryItems.length > 0 && (
              <div className="w-full h-[380px] relative rounded-lg overflow-hidden bg-black/40">
                <CircularGallery
                  items={galleryItems}
                  bend={1}
                  textColor="#ffffff"
                  borderRadius={0.05}
                  scrollEase={0.05}
                  font="bold 24px Figtree"
                  scrollSpeed={2}
                />
              </div>
            )}

            <div className="space-y-2">
              {products.map((p) => (
                <div key={p.id} className="flex gap-3 rounded-lg border border-white/10 p-2 bg-card/40">
                  {p.photo_url && (
                    <img
                      src={p.photo_url}
                      alt={p.title}
                      className="h-16 w-16 rounded-md object-cover flex-shrink-0"
                      loading="lazy"
                    />
                  )}
                  <div className="flex-1 min-w-0">
                    <div className="flex items-start justify-between gap-2">
                      <h5 className="text-sm font-medium truncate">{p.title}</h5>
                      <span className="text-sm font-semibold text-primary whitespace-nowrap">
                        {formatPrice(p.price_cents)}
                      </span>
                    </div>
                    {p.description && (
                      <p className="text-xs text-muted-foreground mt-1 line-clamp-2">{p.description}</p>
                    )}
                  </div>
                </div>
              ))}
            </div>
          </div>
        )}
      </DialogContent>
    </Dialog>
  );
}
