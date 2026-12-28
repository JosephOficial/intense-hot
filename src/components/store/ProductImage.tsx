import logo from "@/assets/logo-aba.png.asset.json";

interface ProductImageProps {
  product: { name: string; image?: string };
  className?: string;
  /** Só o logo, sem o aviso. */
  compact?: boolean;
}

export function ProductImage({ product, className, compact }: ProductImageProps) {
  if (product.image) return <img src={product.image} alt={product.name} className={className} />;
  return (
    <div className="flex h-full w-full flex-col items-center justify-center gap-2 bg-gradient-to-br from-primary/40 to-dark">
      <img src={logo.url} alt="" className="h-14 w-14 rounded-full object-cover" />
      {!compact && <span className="text-xs text-gray-300">Foto em breve</span>}
    </div>
  );
}
