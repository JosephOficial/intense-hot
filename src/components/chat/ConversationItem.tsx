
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
      className="flex items-center px-4 py-3 hover:bg-whatsapp-dark-gray cursor-pointer transition-colors border-b border-whatsapp-dark-gray/20"
    >
      <div className="relative flex-shrink-0">
        <Avatar className="h-12 w-12 border-2 border-transparent">
          <AvatarImage src={profile?.avatar_url} />
          <AvatarFallback className="bg-primary/10 text-primary">
            {profile?.full_name?.[0]?.toUpperCase()}
          </AvatarFallback>
        </Avatar>
        {profile?.is_online && (
          <span className="absolute bottom-0 right-0 h-3 w-3 rounded-full bg-whatsapp-green border-2 border-whatsapp-black" />
        )}
      </div>

      <div className="flex-1 min-w-0 ml-4">
        <div className="flex justify-between items-center">
          <h3 className="text-whatsapp-white font-medium truncate">
            {profile?.full_name || "Usuário"}
          </h3>
          <span className="text-xs text-whatsapp-light-gray whitespace-nowrap ml-2">
            {formatDistanceToNow(new Date(conversation.last_message_time || conversation.created_at), {
              addSuffix: true,
              locale: ptBR
            })}
          </span>
        </div>
        
        <p className="text-sm text-whatsapp-light-gray truncate mt-0.5">
          {conversation.last_message || conversation.content || "Nova mensagem"}
        </p>
      </div>

      {conversation.unread_count > 0 && (
        <div className="ml-2 bg-whatsapp-green rounded-full h-5 w-5 flex items-center justify-center">
          <span className="text-xs text-white font-medium">{conversation.unread_count}</span>
        </div>
      )}
    </div>
  );
}
