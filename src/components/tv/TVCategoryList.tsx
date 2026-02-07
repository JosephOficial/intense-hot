import { memo } from "react";
import { tvCategories, type TVCategory } from "@/data/tvChannels";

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
    <div className="flex gap-2 overflow-x-auto pb-2 scrollbar-hide md:flex-col md:overflow-x-visible md:pb-0 md:gap-1">
      {tvCategories.map((category) => {
        const count = category === "Todos"
          ? Object.values(channelCounts).reduce((a, b) => a + b, 0)
          : channelCounts[category] || 0;

        return (
          <button
            key={category}
            onClick={() => onCategoryChange(category)}
            className={`flex items-center gap-2 whitespace-nowrap rounded-xl px-4 py-2.5 text-sm font-medium transition-all md:w-full md:justify-between ${
              activeCategory === category
                ? "bg-primary text-white shadow-lg shadow-primary/20"
                : "bg-card/60 text-muted-foreground hover:bg-card hover:text-white"
            }`}
          >
            <span className="truncate">{category}</span>
            <span
              className={`text-xs rounded-full px-1.5 py-0.5 min-w-[20px] text-center ${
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
