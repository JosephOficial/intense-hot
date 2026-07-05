import { memo } from "react";
import { MapPin, Store } from "lucide-react";
import type { Shop } from "@/hooks/shops/useShops";

interface Props {
  shop: Shop;
  onClick: () => void;
}

export const ShopCard = memo(function ShopCard({ shop, onClick }: Props) {
  return (
    <button
      onClick={onClick}
      className="group relative overflow-hidden rounded-xl border border-white/10 bg-card/40 backdrop-blur hover:border-primary/60 transition-all text-left"
    >
      <div className="aspect-square w-full bg-black/40 overflow-hidden">
        {shop.thumbnail_url ? (
          <img
            src={shop.thumbnail_url}
            alt={shop.name}
            loading="lazy"
            className="h-full w-full object-cover transition-transform duration-300 group-hover:scale-110"
          />
        ) : (
          <div className="h-full w-full flex items-center justify-center text-muted-foreground">
            <Store className="h-10 w-10" />
          </div>
        )}
      </div>
      <div className="p-2">
        <h3 className="text-sm font-semibold truncate">{shop.name}</h3>
        <div className="mt-1 flex items-center gap-1 text-[11px] text-muted-foreground truncate">
          <MapPin className="h-3 w-3 flex-shrink-0" />
          <span className="truncate">{shop.city ? `${shop.city} · ` : ""}{shop.region}</span>
        </div>
      </div>
    </button>
  );
});
