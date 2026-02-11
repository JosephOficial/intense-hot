import { memo, useMemo } from "react";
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
  // Dynamically add categories from imported channels
  const allCategories = useMemo(() => {
    const extra = Object.keys(channelCounts).filter(
      cat => !tvCategories.includes(cat as any) && cat !== "Todos"
    );
    return [...tvCategories, ...extra];
  }, [channelCounts]);

  return (
    <div className="w-[120px] flex-shrink-0 overflow-y-auto border-r border-white/5 py-1 pb-24">
      {allCategories.map((category) => {
        const count = category === "Todos"
          ? Object.values(channelCounts).reduce((a, b) => a + b, 0)
          : channelCounts[category] || 0;
        const isActive = activeCategory === category;

        return (
          <button
            key={category}
            onClick={() => onCategoryChange(category)}
            className={`flex w-full items-center justify-between px-3 py-2.5 text-left transition-all ${
              isActive
                ? "bg-primary/15 text-primary border-r-2 border-primary"
                : "text-muted-foreground hover:bg-card/60 hover:text-foreground"
            }`}
          >
            <span className="text-[11px] font-medium truncate">{category}</span>
            <span
              className={`text-[10px] ml-1 rounded-full px-1.5 min-w-[18px] text-center ${
                isActive ? "bg-primary text-primary-foreground" : "bg-white/5 text-muted-foreground"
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
