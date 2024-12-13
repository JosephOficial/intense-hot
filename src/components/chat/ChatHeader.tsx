import { MoreVertical, Search, Phone, Video } from "lucide-react";
import { Avatar, AvatarFallback, AvatarImage } from "@/components/ui/avatar";

export function ChatHeader() {
  return (
    <div className="h-16 border-b border-[#374045] bg-[#202C33] flex items-center justify-between px-4">
      <div className="flex items-center space-x-3">
        <Avatar className="h-10 w-10">
          <AvatarImage src="/placeholder.svg" />
          <AvatarFallback>G</AvatarFallback>
        </Avatar>
        <div>
          <h2 className="text-[#E9EDEF] font-medium">Todas as Regiões</h2>
          <p className="text-sm text-[#8696A0]">Grupo Ativo</p>
        </div>
      </div>
      <div className="flex items-center space-x-2">
        <button className="text-[#AEBAC1] hover:text-[#E9EDEF] transition-colors p-2">
          <Search className="h-5 w-5" />
        </button>
        <button className="text-[#AEBAC1] hover:text-[#E9EDEF] transition-colors p-2">
          <Phone className="h-5 w-5" />
        </button>
        <button className="text-[#AEBAC1] hover:text-[#E9EDEF] transition-colors p-2">
          <Video className="h-5 w-5" />
        </button>
        <button className="text-[#AEBAC1] hover:text-[#E9EDEF] transition-colors p-2">
          <MoreVertical className="h-5 w-5" />
        </button>
      </div>
    </div>
  );
}