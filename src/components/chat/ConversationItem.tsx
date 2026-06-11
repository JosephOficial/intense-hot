
import { Avatar, AvatarFallback, AvatarImage } from "@/components/ui/avatar";
import { formatDistanceToNow } from "date-fns";
import { ptBR } from "date-fns/locale";
import { useNavigate } from "react-router-dom";
import { Archive, ArchiveRestore } from "lucide-react";
import { Button } from "@/components/ui/button";

interface ConversationItemProps {
  conversation: {
    id: string;
    sender_id: string;
    receiver_id: string;
    content: string;
    created_at: string;
    profile_data: any;
    last_message: string;
    last_message_time: string;
    unread_count: number;
    type: string;
  };
  currentUserId?: string;
  onSelect: (userId: string) => void;
  isArchived?: boolean;
  onToggleArchive?: (userId: string) => void;
}

export function ConversationItem({ conversation, currentUserId, onSelect, isArchived, onToggleArchive }: ConversationItemProps) {
  const isReceiver = conversation.receiver_id === currentUserId;
  const profile = conversation.profile_data;
  const otherUserId = isReceiver ? conversation.sender_id : conversation.receiver_id;
  const navigate = useNavigate();
  const backgroundUrl = (profile as any)?.conversation_background_url as string | undefined;

  return (
    <div
      onClick={() => onSelect(otherUserId)}
      className="relative flex items-center px-4 py-3 hover:bg-[#262B38] cursor-pointer transition-colors overflow-hidden"
      style={
        backgroundUrl
          ? { backgroundImage: `url(${backgroundUrl})`, backgroundSize: "cover", backgroundPosition: "center" }
          : undefined
      }
    >
      {backgroundUrl && <div className="absolute inset-0 bg-black/55 pointer-events-none" />}
      <div className="relative flex items-center w-full">

      <div className="relative flex-shrink-0">
        <Avatar className="h-12 w-12 border-2 border-transparent cursor-pointer" onClick={(e) => { e.stopPropagation(); navigate(`/perfil/${otherUserId}`); }}>
          <AvatarImage src={profile?.avatar_url} />
          <AvatarFallback className="bg-primary/10 text-primary">
            {profile?.full_name?.[0]?.toUpperCase()}
          </AvatarFallback>
        </Avatar>
        {profile?.is_online && (
          <span className="absolute bottom-0 right-0 h-3 w-3 rounded-full bg-green-500 border-2 border-[#1A1F2C]" />
        )}
      </div>

      <div className="flex-1 min-w-0 ml-4">
        <div className="flex justify-between items-center">
          <h3 className="text-white font-medium truncate cursor-pointer hover:underline" onClick={(e) => { e.stopPropagation(); navigate(`/perfil/${otherUserId}`); }}>
            {profile?.full_name || "Usuário"}
          </h3>
          <span className="text-xs text-gray-400 whitespace-nowrap ml-2">
            {formatDistanceToNow(new Date(conversation.last_message_time || conversation.created_at), {
              addSuffix: true,
              locale: ptBR
            })}
          </span>
        </div>
        
        <p className="text-sm text-gray-400 truncate mt-0.5">
          {conversation.last_message || conversation.content || "Nova mensagem"}
        </p>
      </div>

      {conversation.unread_count > 0 && (
        <div className="ml-2 bg-primary rounded-full h-5 w-5 flex items-center justify-center">
          <span className="text-xs text-white font-medium">{conversation.unread_count}</span>
        </div>
      )}

      {onToggleArchive && (
        <Button
          variant="ghost"
          size="icon"
          className="ml-2 h-8 w-8 text-gray-400 hover:text-white hover:bg-white/10"
          onClick={(e) => {
            e.stopPropagation();
            onToggleArchive(otherUserId);
          }}
          title={isArchived ? "Desarquivar conversa" : "Arquivar conversa"}
        >
          {isArchived ? <ArchiveRestore className="h-4 w-4" /> : <Archive className="h-4 w-4" />}
        </Button>
      )}
      </div>
    </div>
  );
}

