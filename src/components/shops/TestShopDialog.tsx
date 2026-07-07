import { Dialog, DialogContent } from "@/components/ui/dialog";
import {
  ArrowLeft,
  Heart,
  ShoppingCart,
  Minus,
  Plus,
  Star,
  Search,
} from "lucide-react";
import { useMemo, useState } from "react";
import { motion, AnimatePresence, PanInfo } from "framer-motion";
import { cn } from "@/lib/utils";

interface Props {
  open: boolean;
  onOpenChange: (o: boolean) => void;
}

type Product = {
  id: string;
  title: string;
  price: number;
  image: string;
  category: string;
  description: string;
};

const CATEGORIES = [
  { id: "hand", label: "HAND BAG", emoji: "👜" },
  { id: "back", label: "BACKPACK", emoji: "🎒" },
  { id: "clutch", label: "CLUTCH", emoji: "👛" },
  { id: "box", label: "BOX BAGS", emoji: "🧳" },
];

const PRODUCTS: Product[] = [
  {
    id: "p1",
    title: "Medium Lady D-Lite Bag",
    price: 4600,
    image:
      "https://images.unsplash.com/photo-1584917865442-de89df76afd3?auto=format&fit=crop&w=600&q=80",
    category: "hand",
    description:
      "Unveiled at the Cruise 2024 Fashion Show, the refined style showcases the iconic blue Dior Oblique embroidery and calfskin. Designed to keep all the daily essentials at hand.",
  },
  {
    id: "p2",
    title: "Small Dior Hit The Road",
    price: 2900,
    image:
      "https://images.unsplash.com/photo-1548036328-c9fa89d128fa?auto=format&fit=crop&w=600&q=80",
    category: "back",
    description:
      "A modern take on the classic backpack. Crafted with premium leather and finished with signature hardware for an elegant, versatile look.",
  },
  {
    id: "p3",
    title: "Saddle Clutch Pouch",
    price: 1850,
    image:
      "https://images.unsplash.com/photo-1591561954557-26941169b49e?auto=format&fit=crop&w=600&q=80",
    category: "clutch",
    description:
      "Compact clutch with detachable strap. Perfect for evening events, crafted in smooth grained calfskin with tonal stitching.",
  },
  {
    id: "p4",
    title: "Vanity Box Bag",
    price: 3200,
    image:
      "https://images.unsplash.com/photo-1622560480605-d83c853bc5c3?auto=format&fit=crop&w=600&q=80",
    category: "box",
    description:
      "Structured box silhouette with satin-finish hardware. A bold statement piece for the modern collector.",
  },
];

const COLORS = ["#e9c9a1", "#6c6c6c", "#1a1a1a"];

function formatUSD(v: number) {
  return `$${v.toLocaleString("en-US", { minimumFractionDigits: 2, maximumFractionDigits: 2 })}`;
}

export function TestShopDialog({ open, onOpenChange }: Props) {
  const [catIdx, setCatIdx] = useState(0);
  const filtered = useMemo(
    () => PRODUCTS.filter((p) => p.category === CATEGORIES[catIdx].id),
    [catIdx]
  );
  const items = filtered.length ? filtered : PRODUCTS;
  const [idx, setIdx] = useState(0);
  const current = items[idx % items.length];
  const [detail, setDetail] = useState<Product | null>(null);
  const [qty, setQty] = useState(1);
  const [showMore, setShowMore] = useState(false);
  const [liked, setLiked] = useState(false);
  const [colorIdx, setColorIdx] = useState(0);
  const [dir, setDir] = useState(0);

  const paginate = (delta: number) => {
    setDir(delta);
    setIdx((i) => (i + delta + items.length) % items.length);
  };

  const handleDragEnd = (_: unknown, info: PanInfo) => {
    const threshold = 60;
    if (info.offset.x < -threshold || info.velocity.x < -400) paginate(1);
    else if (info.offset.x > threshold || info.velocity.x > 400) paginate(-1);
  };

  const slideVariants = {
    enter: (d: number) => ({ x: d > 0 ? 300 : -300, opacity: 0, scale: 0.85 }),
    center: { x: 0, opacity: 1, scale: 1 },
    exit: (d: number) => ({ x: d > 0 ? -300 : 300, opacity: 0, scale: 0.85 }),
  };

  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent className="p-0 border-0 bg-transparent shadow-none max-w-md w-full h-[92vh] sm:h-[90vh] overflow-hidden [&>button]:hidden">
        <div className="relative w-full h-full rounded-[28px] overflow-hidden bg-[#f7ecec] text-neutral-900 flex flex-col">
          {!detail && (
            <div className="flex-1 overflow-hidden flex flex-col">
              {/* Header */}
              <div className="flex items-center justify-between px-5 pt-5">
                <div className="flex items-center gap-3">
                  <div className="h-11 w-11 rounded-full bg-gradient-to-br from-amber-300 to-rose-400 flex items-center justify-center text-white font-bold">
                    LT
                  </div>
                  <div>
                    <div className="text-[11px] text-neutral-500 leading-tight">
                      Good Morning
                    </div>
                    <div className="text-sm font-semibold leading-tight">
                      Loja Teste
                    </div>
                  </div>
                </div>
                <button
                  onClick={() => onOpenChange(false)}
                  className="h-10 w-10 rounded-full bg-white flex items-center justify-center shadow-sm"
                  aria-label="Carrinho"
                >
                  <ShoppingCart className="h-5 w-5 text-neutral-700" />
                </button>
              </div>

              {/* Title */}
              <div className="px-5 mt-5">
                <h2 className="text-[26px] font-extrabold leading-tight">
                  Discover Your Best <br />
                  HandBag!
                </h2>
              </div>

              {/* Search */}
              <div className="px-5 mt-4">
                <div className="flex items-center gap-2 bg-white rounded-full px-4 h-11 shadow-sm">
                  <Search className="h-4 w-4 text-neutral-400" />
                  <span className="text-sm text-neutral-400">Search bags…</span>
                </div>
              </div>

              {/* Teal panel */}
              <div className="mx-4 mt-5 rounded-[28px] bg-[#0d5b62] px-5 pt-5 pb-6 relative overflow-hidden flex-1 flex flex-col">
                {/* Category row */}
                <div className="flex items-start justify-between gap-3">
                  {CATEGORIES.map((c, i) => (
                    <button
                      key={c.id}
                      onClick={() => {
                        setCatIdx(i);
                        setIdx(0);
                      }}
                      className="flex flex-col items-center gap-1.5 flex-1 focus:outline-none"
                    >
                      <div
                        className={cn(
                          "h-14 w-14 rounded-2xl flex items-center justify-center text-2xl transition-all",
                          i === catIdx
                            ? "bg-[#c9f26a] scale-105 shadow-md"
                            : "bg-white/95"
                        )}
                      >
                        {c.emoji}
                      </div>
                      <span
                        className={cn(
                          "text-[9px] font-bold tracking-wider uppercase",
                          i === catIdx ? "text-[#c9f26a]" : "text-white/80"
                        )}
                      >
                        {c.label}
                      </span>
                    </button>
                  ))}
                </div>

                {/* Featured swipeable product */}
                <div className="relative flex-1 mt-4 flex items-center justify-center min-h-[220px]">
                  <AnimatePresence initial={false} custom={dir} mode="popLayout">
                    <motion.button
                      key={current.id}
                      custom={dir}
                      variants={slideVariants}
                      initial="enter"
                      animate="center"
                      exit="exit"
                      transition={{
                        x: { type: "spring", stiffness: 260, damping: 30 },
                        opacity: { duration: 0.2 },
                        scale: { duration: 0.25 },
                      }}
                      drag="x"
                      dragConstraints={{ left: 0, right: 0 }}
                      dragElastic={0.35}
                      onDragEnd={handleDragEnd}
                      onClick={() => {
                        setDetail(current);
                        setQty(1);
                        setShowMore(false);
                        setColorIdx(0);
                        setLiked(false);
                      }}
                      className="absolute inset-0 flex flex-col items-center justify-center cursor-grab active:cursor-grabbing focus:outline-none"
                    >
                      <div className="w-full h-[180px] flex items-center justify-center pointer-events-none">
                        <img
                          src={current.image}
                          alt={current.title}
                          draggable={false}
                          className="max-h-full max-w-[70%] object-contain drop-shadow-2xl select-none"
                        />
                      </div>
                    </motion.button>
                  </AnimatePresence>

                  {/* Peek previous/next hints */}
                  <div className="pointer-events-none absolute left-0 top-1/2 -translate-y-1/2 opacity-30">
                    <img
                      src={items[(idx - 1 + items.length) % items.length].image}
                      alt=""
                      className="h-24 w-16 object-contain blur-[1px]"
                    />
                  </div>
                  <div className="pointer-events-none absolute right-0 top-1/2 -translate-y-1/2 opacity-30">
                    <img
                      src={items[(idx + 1) % items.length].image}
                      alt=""
                      className="h-24 w-16 object-contain blur-[1px]"
                    />
                  </div>
                </div>

                <div className="text-center mt-2">
                  <div className="text-white font-semibold text-base">
                    {current.title}
                  </div>
                  <div className="text-white/90 text-sm mt-0.5">
                    {formatUSD(current.price)}
                  </div>
                  <div className="flex items-center justify-center gap-1.5 mt-3">
                    {items.map((_, i) => (
                      <span
                        key={i}
                        className={cn(
                          "h-1.5 rounded-full transition-all",
                          i === idx ? "w-5 bg-[#c9f26a]" : "w-1.5 bg-white/40"
                        )}
                      />
                    ))}
                  </div>
                </div>
              </div>
            </div>
          )}

          {/* DETAIL VIEW */}
          {detail && (
            <div className="flex-1 overflow-y-auto pb-24 relative bg-[#f7ecec]">
              <div className="flex items-center justify-between px-5 pt-5">
                <button
                  onClick={() => setDetail(null)}
                  className="h-10 w-10 rounded-full bg-white flex items-center justify-center shadow"
                >
                  <ArrowLeft className="h-5 w-5 text-neutral-800" />
                </button>
                <button
                  onClick={() => setLiked((v) => !v)}
                  className="h-10 w-10 rounded-full bg-white flex items-center justify-center shadow"
                >
                  <Heart
                    className={cn(
                      "h-5 w-5",
                      liked ? "fill-red-500 text-red-500" : "text-neutral-700"
                    )}
                  />
                </button>
              </div>

              <motion.div
                initial={{ scale: 0.9, opacity: 0 }}
                animate={{ scale: 1, opacity: 1 }}
                transition={{ type: "spring", stiffness: 220, damping: 22 }}
                className="w-full h-64 flex items-center justify-center px-6 mt-2"
              >
                <img
                  src={detail.image}
                  alt={detail.title}
                  className="max-h-full max-w-full object-contain drop-shadow-xl"
                />
              </motion.div>

              <div className="px-5 mt-4">
                <div className="flex items-start gap-3">
                  <div className="h-14 w-14 rounded-full bg-white shadow flex flex-col items-center justify-center text-[10px] font-bold text-neutral-800 px-1">
                    <span className="text-[9px] text-neutral-500">$</span>
                    <span className="leading-none">{detail.price.toFixed(1)}</span>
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

                {/* Color + Qty */}
                <div className="flex items-center justify-between mt-5">
                  <div>
                    <div className="text-xs font-semibold text-neutral-700">
                      Color
                    </div>
                    <div className="flex items-center gap-2 mt-2">
                      {COLORS.map((c, i) => (
                        <button
                          key={c}
                          onClick={() => setColorIdx(i)}
                          className={cn(
                            "h-7 w-7 rounded-full border-2 transition-all",
                            i === colorIdx
                              ? "border-neutral-900 scale-110"
                              : "border-transparent"
                          )}
                          style={{ backgroundColor: c }}
                        />
                      ))}
                    </div>
                  </div>
                  <div>
                    <div className="text-xs font-semibold text-neutral-700 text-right">
                      Qty
                    </div>
                    <div className="flex items-center gap-3 mt-2">
                      <button
                        onClick={() => setQty((q) => Math.max(1, q - 1))}
                        className="h-7 w-7 rounded-full bg-white shadow flex items-center justify-center"
                      >
                        <Minus className="h-3.5 w-3.5" />
                      </button>
                      <span className="w-5 text-center font-semibold text-sm">
                        {qty}
                      </span>
                      <button
                        onClick={() => setQty((q) => q + 1)}
                        className="h-7 w-7 rounded-full bg-white shadow flex items-center justify-center"
                      >
                        <Plus className="h-3.5 w-3.5" />
                      </button>
                    </div>
                  </div>
                </div>

                <div className="mt-5">
                  <h4 className="font-bold text-sm">Description</h4>
                  <p
                    className={cn(
                      "text-sm text-neutral-600 mt-2",
                      !showMore && "line-clamp-3"
                    )}
                  >
                    {detail.description}
                  </p>
                  <button
                    onClick={() => setShowMore((v) => !v)}
                    className="text-sm font-semibold text-neutral-800 mt-2 underline"
                  >
                    {showMore ? "Show less" : "Show more"}
                  </button>
                </div>
              </div>

              <div className="absolute bottom-4 left-0 right-0 px-6">
                <button
                  onClick={() => setDetail(null)}
                  className="w-full h-14 rounded-full bg-neutral-900 text-white font-semibold flex items-center justify-center gap-2 shadow-lg active:scale-[0.98] transition"
                >
                  <ShoppingCart className="h-5 w-5" />
                  Add To Cart
                </button>
              </div>
            </div>
          )}
        </div>
      </DialogContent>
    </Dialog>
  );
}
