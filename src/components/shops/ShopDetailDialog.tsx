import { Dialog, DialogContent } from "@/components/ui/dialog";
import {
  ArrowLeft,
  Heart,
  ShoppingCart,
  Minus,
  Plus,
  MapPin,
  Star,
} from "lucide-react";
import { useEffect, useMemo, useState } from "react";
import type { Shop, ShopProduct } from "@/hooks/shops/useShops";
import { cn } from "@/lib/utils";

interface Props {
  shop: Shop | null;
  open: boolean;
  onOpenChange: (o: boolean) => void;
}

function formatPrice(cents: number) {
  return (cents / 100).toLocaleString("pt-BR", {
    style: "currency",
    currency: "BRL",
  });
}

function initials(name: string) {
  return name
    .split(" ")
    .map((s) => s[0])
    .filter(Boolean)
    .slice(0, 2)
    .join("")
    .toUpperCase();
}

export function ShopDetailDialog({ shop, open, onOpenChange }: Props) {
  const products = useMemo(
    () =>
      shop
        ? [...(shop.products ?? [])]
            .sort((a, b) => a.position - b.position)
            .filter((p) => !!p.photo_url || !!p.title)
        : [],
    [shop]
  );

  const [selectedIdx, setSelectedIdx] = useState(0);
  const [detail, setDetail] = useState<ShopProduct | null>(null);
  const [qty, setQty] = useState(1);
  const [showMore, setShowMore] = useState(false);
  const [liked, setLiked] = useState(false);

  useEffect(() => {
    if (open) {
      setSelectedIdx(0);
      setDetail(null);
      setQty(1);
      setShowMore(false);
      setLiked(false);
    }
  }, [open, shop?.id]);

  if (!shop) return null;

  const featured = products[selectedIdx] ?? null;

  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent
        className="p-0 border-0 bg-transparent shadow-none max-w-md w-full h-[92vh] sm:h-[90vh] overflow-hidden [&>button]:hidden"
      >
        <div className="relative w-full h-full rounded-2xl overflow-hidden bg-[#f7ecec] text-neutral-900 flex flex-col">
          {/* HOME VIEW */}
          {!detail && (
            <div className="flex-1 overflow-y-auto pb-6">
              {/* Header */}
              <div className="flex items-center justify-between px-5 pt-5">
                <div className="flex items-center gap-3">
                  <div className="h-11 w-11 rounded-full bg-neutral-300 overflow-hidden flex items-center justify-center text-sm font-semibold text-neutral-700">
                    {shop.thumbnail_url ? (
                      <img
                        src={shop.thumbnail_url}
                        alt={shop.name}
                        className="h-full w-full object-cover"
                      />
                    ) : (
                      initials(shop.name)
                    )}
                  </div>
                  <div>
                    <div className="text-[11px] text-neutral-500 leading-tight">
                      Bem-vindo(a)
                    </div>
                    <div className="text-sm font-semibold leading-tight">
                      {shop.name}
                    </div>
                  </div>
                </div>
                <button
                  onClick={() => onOpenChange(false)}
                  className="h-10 w-10 rounded-full bg-white/70 flex items-center justify-center shadow-sm"
                  aria-label="Fechar"
                >
                  <ShoppingCart className="h-5 w-5 text-neutral-700" />
                </button>
              </div>

              {/* Title */}
              <div className="px-5 mt-5">
                <h2 className="text-2xl font-extrabold leading-tight">
                  Descubra os melhores <br />
                  produtos!
                </h2>
                {shop.description && (
                  <p className="text-xs text-neutral-500 mt-2 line-clamp-2">
                    {shop.description}
                  </p>
                )}
                <div className="flex items-center gap-1 text-[11px] text-neutral-500 mt-2">
                  <MapPin className="h-3 w-3" />
                  <span>
                    {shop.city ? `${shop.city} · ` : ""}
                    {shop.region}
                  </span>
                </div>
              </div>

              {/* Teal panel */}
              <div className="mx-4 mt-5 rounded-3xl bg-[#0d5b62] p-5 pb-6 relative overflow-hidden">
                {/* Product icons row */}
                <div className="flex items-start gap-3 overflow-x-auto pb-1 no-scrollbar">
                  {products.length === 0 && (
                    <div className="text-white/70 text-sm py-6 w-full text-center">
                      Esta loja ainda não tem produtos.
                    </div>
                  )}
                  {products.map((p, i) => (
                    <button
                      key={p.id}
                      onClick={() => setSelectedIdx(i)}
                      className="flex flex-col items-center gap-1 flex-shrink-0 focus:outline-none"
                    >
                      <div
                        className={cn(
                          "h-16 w-16 rounded-full overflow-hidden bg-white/95 flex items-center justify-center transition-all",
                          i === selectedIdx
                            ? "ring-2 ring-white scale-105"
                            : "opacity-85"
                        )}
                      >
                        {p.photo_url ? (
                          <img
                            src={p.photo_url}
                            alt={p.title}
                            className="h-full w-full object-cover"
                          />
                        ) : (
                          <span className="text-neutral-600 text-xs">
                            {i + 1}
                          </span>
                        )}
                      </div>
                      <span className="text-[10px] font-semibold tracking-wide text-white uppercase max-w-[64px] truncate">
                        {p.title || `Item ${i + 1}`}
                      </span>
                    </button>
                  ))}
                </div>

                {/* Featured product */}
                {featured && (
                  <button
                    onClick={() => {
                      setDetail(featured);
                      setQty(1);
                      setShowMore(false);
                    }}
                    className="w-full mt-4 flex flex-col items-center focus:outline-none"
                  >
                    <div className="w-full h-48 flex items-center justify-center">
                      {featured.photo_url ? (
                        <img
                          src={featured.photo_url}
                          alt={featured.title}
                          className="max-h-full max-w-[80%] object-contain drop-shadow-2xl"
                        />
                      ) : (
                        <div className="h-full w-32 rounded-xl bg-white/10" />
                      )}
                    </div>
                    <div className="mt-3 text-white font-semibold text-center">
                      {featured.title || "Produto"}
                    </div>
                    <div className="text-white/90 text-sm mt-1">
                      {formatPrice(featured.price_cents)}
                    </div>
                    {/* Dots */}
                    <div className="flex items-center gap-1.5 mt-3">
                      {products.map((_, i) => (
                        <span
                          key={i}
                          className={cn(
                            "h-1.5 rounded-full transition-all",
                            i === selectedIdx
                              ? "w-5 bg-[#c9f26a]"
                              : "w-1.5 bg-white/40"
                          )}
                        />
                      ))}
                    </div>
                  </button>
                )}
              </div>
            </div>
          )}

          {/* PRODUCT DETAIL VIEW */}
          {detail && (
            <div className="flex-1 overflow-y-auto pb-24 relative">
              {/* Top bar */}
              <div className="flex items-center justify-between px-5 pt-5">
                <button
                  onClick={() => setDetail(null)}
                  className="h-10 w-10 rounded-full bg-white flex items-center justify-center shadow"
                  aria-label="Voltar"
                >
                  <ArrowLeft className="h-5 w-5 text-neutral-800" />
                </button>
                <button
                  onClick={() => setLiked((v) => !v)}
                  className="h-10 w-10 rounded-full bg-white flex items-center justify-center shadow"
                  aria-label="Curtir"
                >
                  <Heart
                    className={cn(
                      "h-5 w-5 transition-colors",
                      liked ? "fill-red-500 text-red-500" : "text-neutral-700"
                    )}
                  />
                </button>
              </div>

              {/* Image */}
              <div className="w-full h-64 flex items-center justify-center px-6 mt-2">
                {detail.photo_url ? (
                  <img
                    src={detail.photo_url}
                    alt={detail.title}
                    className="max-h-full max-w-full object-contain drop-shadow-xl"
                  />
                ) : (
                  <div className="h-full w-40 rounded-xl bg-neutral-200" />
                )}
              </div>

              {/* Info */}
              <div className="px-5 mt-4">
                <div className="flex items-center gap-3">
                  <div className="h-14 w-14 rounded-full bg-white shadow flex items-center justify-center text-xs font-bold text-neutral-800 text-center leading-tight px-1">
                    {formatPrice(detail.price_cents)}
                  </div>
                  <div className="flex-1">
                    <h3 className="text-lg font-bold leading-tight">
                      {detail.title}
                    </h3>
                    <div className="flex items-center gap-0.5 mt-1">
                      {[0, 1, 2, 3, 4].map((i) => (
                        <Star
                          key={i}
                          className="h-3.5 w-3.5 fill-amber-400 text-amber-400"
                        />
                      ))}
                    </div>
                  </div>
                </div>

                {/* Qty */}
                <div className="flex items-center justify-between mt-5">
                  <div>
                    <div className="text-xs text-neutral-500">Quantidade</div>
                  </div>
                  <div className="flex items-center gap-3">
                    <button
                      onClick={() => setQty((q) => Math.max(1, q - 1))}
                      className="h-8 w-8 rounded-full bg-white shadow flex items-center justify-center"
                    >
                      <Minus className="h-4 w-4" />
                    </button>
                    <span className="w-6 text-center font-semibold">{qty}</span>
                    <button
                      onClick={() => setQty((q) => q + 1)}
                      className="h-8 w-8 rounded-full bg-white shadow flex items-center justify-center"
                    >
                      <Plus className="h-4 w-4" />
                    </button>
                  </div>
                </div>

                {/* Description */}
                <div className="mt-5">
                  <h4 className="font-bold text-sm">Descrição</h4>
                  <p
                    className={cn(
                      "text-sm text-neutral-600 mt-2 whitespace-pre-wrap",
                      !showMore && "line-clamp-3"
                    )}
                  >
                    {detail.description || "Sem descrição."}
                  </p>
                  {(detail.description?.length ?? 0) > 100 && (
                    <button
                      onClick={() => setShowMore((v) => !v)}
                      className="text-sm font-semibold text-neutral-800 mt-2 underline"
                    >
                      {showMore ? "Mostrar menos" : "Mostrar mais"}
                    </button>
                  )}
                </div>
              </div>

              {/* Floating Add To Cart (decorative) */}
              <div className="absolute bottom-4 left-0 right-0 px-6">
                <button
                  onClick={() => setDetail(null)}
                  className="w-full h-14 rounded-full bg-neutral-900 text-white font-semibold flex items-center justify-center gap-2 shadow-lg active:scale-[0.98] transition"
                >
                  <ShoppingCart className="h-5 w-5" />
                  Ver na loja
                </button>
              </div>
            </div>
          )}
        </div>
      </DialogContent>
    </Dialog>
  );
}
