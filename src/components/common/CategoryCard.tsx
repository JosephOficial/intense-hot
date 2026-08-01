import { memo } from "react";
import { OptimizedImage } from "@/components/optimized/OptimizedImage";
interface CategoryCardProps {
  id: number;
  title: string;
  users: string;
  icon: React.ReactNode;
  image: string;
  onClick: () => void;
}
export const CategoryCard = memo(function CategoryCard({
  title,
  users,
  icon,
  image,
  onClick
}: CategoryCardProps) {
  return (
    <div 
      onClick={onClick} 
      className="group relative cursor-pointer overflow-hidden rounded-2xl border border-gray-800 neon-border hover:border-primary transition-all"
    >
      <div className="aspect-[16/10]">
        <OptimizedImage 
          src={image} 
          alt={title} 
          className="h-full w-full object-cover transition-transform duration-300 group-hover:scale-110" 
          width={400} 
          height={250} 
          quality={80} 
        />
      </div>
      <div className="absolute inset-0 bg-gradient-to-t from-black/90 via-black/45 to-transparent" />
      <div className="absolute bottom-0 left-0 right-0 p-3">
        <div className="flex items-center gap-2">
          {icon}
          <span className="text-sm font-semibold leading-tight tracking-tight text-white">
            {title}
          </span>
        </div>
      </div>
    </div>
  );
});