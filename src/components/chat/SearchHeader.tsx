import { Search } from "lucide-react";

interface SearchHeaderProps {
  searchQuery: string;
  onSearchChange: (query: string) => void;
}

export function SearchHeader({ searchQuery, onSearchChange }: SearchHeaderProps) {
  return (
    <div className="p-3 border-b border-[#374045]">
      <div className="relative">
        <Search className="absolute left-3 top-1/2 transform -translate-y-1/2 text-[#8696A0] h-5 w-5" />
        <input
          type="text"
          value={searchQuery}
          onChange={(e) => onSearchChange(e.target.value)}
          placeholder="Pesquisar ou começar nova conversa"
          className="w-full bg-[#202C33] text-[#E9EDEF] pl-10 pr-4 py-2 rounded-lg placeholder-[#8696A0] focus:outline-none"
        />
      </div>
    </div>
  );
}