import { Avatar, AvatarFallback, AvatarImage } from "@/components/ui/avatar";
import { Check } from "lucide-react";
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
      className="flex items-center px-4 py-3 border-b border-gray-800 hover:bg-dark-lighter cursor-pointer transition-colors"
    >
      <div className="relative flex-shrink-0">
        <Avatar className="h-12 w-12">
          <AvatarImage src={profile?.avatar_url} />
          <AvatarFallback>
            {profile?.full_name?.[0]?.toUpperCase()}
          </AvatarFallback>
        </Avatar>
        {profile?.is_online && (
          <span className="absolute bottom-0 right-0 h-3 w-3 rounded-full bg-green-500 border-2 border-dark" />
        )}
      </div>

      <div className="flex-1 min-w-0 ml-4">
        <div className="flex justify-between items-center">
          <h3 className="text-white font-medium truncate">
            {profile?.full_name || "Usuário"}
          </h3>
          <span className="text-xs text-gray-400 whitespace-nowrap ml-2">
            {formatDistanceToNow(new Date(conversation.last_message_time || conversation.created_at), {
              addSuffix: true,
              locale: ptBR
            })}
          </span>
        </div>
        
        <div className="flex items-center text-sm">
          <div className="flex items-center text-gray-400 mr-1">
            {isReceiver ? null : <Check className="h-4 w-4 mr-1" />}
          </div>
          <p className="text-gray-400 truncate">
            {conversation.last_message || conversation.content || "Nova mensagem"}
          </p>
        </div>
      </div>

      {conversation.unread_count > 0 && (
        <div className="ml-2 bg-primary rounded-full h-5 w-5 flex items-center justify-center">
          <span className="text-xs text-white">{conversation.unread_count}</span>
        </div>
      )}
    </div>
  );
}