import { cn } from "@/lib/utils";

interface ChatTabsProps {
  activeTab: 'direct';
  onTabChange: (tab: 'direct') => void;
}

export function ChatTabs({ activeTab, onTabChange }: ChatTabsProps) {
  return (
    <div className="flex p-2 space-x-2 text-sm bg-[#111B21] border-b border-[#374045]">
      <button
        onClick={() => onTabChange('direct')}
        className={cn(
          "px-3 py-1 rounded-lg transition-colors text-[#E9EDEF] bg-[#2A3942]"
        )}
      >
        Diretas
      </button>
    </div>
  );
}