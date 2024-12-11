import { cn } from "@/lib/utils";

interface ChatTabsProps {
  activeTab: 'direct' | 'groups';
  onTabChange: (tab: 'direct' | 'groups') => void;
}

export function ChatTabs({ activeTab, onTabChange }: ChatTabsProps) {
  return (
    <div className="flex p-2 space-x-2 text-sm text-[#6C7883]">
      <button
        onClick={() => onTabChange('direct')}
        className={cn(
          "px-3 py-1 rounded-lg transition-colors",
          activeTab === 'direct' ? "bg-[#2B5278] text-white" : "hover:bg-[#242F3D]"
        )}
      >
        Diretas
      </button>
      <button
        onClick={() => onTabChange('groups')}
        className={cn(
          "px-3 py-1 rounded-lg transition-colors",
          activeTab === 'groups' ? "bg-[#2B5278] text-white" : "hover:bg-[#242F3D]"
        )}
      >
        Grupos
      </button>
    </div>
  );
}