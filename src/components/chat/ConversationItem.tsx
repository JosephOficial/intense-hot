
import { Avatar, AvatarFallback, AvatarImage } from "@/components/ui/avatar";
import { formatDistanceToNow } from "date-fns";
import { ptBR } from "date-fns/locale";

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
}

export function ConversationItem({ conversation, currentUserId, onSelect }: ConversationItemProps) {
  const isReceiver = conversation.receiver_id === currentUserId;
  const profile = conversation.profile_data;
  const otherUserId = isReceiver ? conversation.sender_id : conversation.receiver_id;

  return (
    <div
      onClick={() => onSelect(otherUserId)}
      className="flex items-center px-4 py-3 hover:bg-[#1F2C34] cursor-pointer transition-colors border-b border-[#374151]/20"
    >
      <div className="relative flex-shrink-0">
        <Avatar className="h-12 w-12">
          <AvatarImage src={profile?.avatar_url} />
          <AvatarFallback className="bg-[#6B7280] text-[#E9EDEF] font-semibold">
            {profile?.full_name?.[0]?.toUpperCase() || 'U'}
          </AvatarFallback>
        </Avatar>
        {profile?.is_online && (
          <span className="absolute bottom-0 right-0 h-3 w-3 rounded-full bg-[#25D366] border-2 border-[#0B141B]" />
        )}
      </div>

      <div className="flex-1 min-w-0 ml-4">
        <div className="flex justify-between items-center">
          <h3 className="text-[#E9EDEF] font-medium truncate">
            {profile?.full_name || "Usuário"}
          </h3>
          <span className="text-xs text-[#8696A0] whitespace-nowrap ml-2">
            {formatDistanceToNow(new Date(conversation.last_message_time || conversation.created_at), {
              addSuffix: true,
              locale: ptBR
            })}
          </span>
        </div>
        
        <p className="text-sm text-[#8696A0] truncate mt-0.5">
          {conversation.last_message || conversation.content || "Nova mensagem"}
        </p>
      </div>

      {conversation.unread_count > 0 && (
        <div className="ml-2 bg-[#25D366] rounded-full h-5 w-5 flex items-center justify-center">
          <span className="text-xs text-[#111B21] font-medium">
            {conversation.unread_count > 99 ? '99+' : conversation.unread_count}
          </span>
        </div>
      )}
    </div>
  );
}
