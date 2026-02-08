import { memo } from "react";
import { tvCategories } from "@/data/tvChannels";

interface TVCategoryListProps {
  activeCategory: string;
  onCategoryChange: (category: string) => void;
  channelCounts: Record<string, number>;
}

export const TVCategoryList = memo(function TVCategoryList({
  activeCategory,
  onCategoryChange,
  channelCounts,
}: TVCategoryListProps) {
  return (
    <div className="flex flex-wrap gap-1.5">
      {tvCategories.map((category) => {
        const count = category === "Todos"
          ? Object.values(channelCounts).reduce((a, b) => a + b, 0)
          : channelCounts[category] || 0;

        return (
          <button
            key={category}
            onClick={() => onCategoryChange(category)}
            className={`flex items-center gap-1.5 whitespace-nowrap rounded-full px-3 py-1.5 text-xs font-medium transition-all ${
              activeCategory === category
                ? "bg-primary text-primary-foreground shadow-lg shadow-primary/20"
                : "bg-card/60 text-muted-foreground hover:bg-card hover:text-foreground"
            }`}
          >
            <span>{category}</span>
            <span
              className={`text-[10px] rounded-full px-1 min-w-[16px] text-center ${
                activeCategory === category
                  ? "bg-white/20"
                  : "bg-white/5"
              }`}
            >
              {count}
            </span>
          </button>
        );
      })}
    </div>
  );
});
