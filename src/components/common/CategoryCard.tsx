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
      className="group relative cursor-pointer overflow-hidden rounded-xl border border-gray-800 neon-border"
    >
      <div className="aspect-[16/9]">
        <OptimizedImage
          src={image}
          alt={title}
          className="h-full w-full object-cover transition-transform duration-300 group-hover:scale-110"
          width={400}
          height={225}
          quality={80}
        />
      </div>
      <div className="absolute inset-0 bg-gradient-to-t from-black/80 via-black/50 to-transparent" />
      <div className="absolute bottom-0 left-0 right-0 p-4">
        <div className="flex items-center justify-between">
          <div className="flex items-center space-x-2">
            {icon}
            <span className="text-lg font-medium text-white">
              {title}
            </span>
          </div>
          <span className="text-sm text-gray-300">{users}</span>
        </div>
      </div>
    </div>
  );
});