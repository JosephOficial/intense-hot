
import { Avatar, AvatarFallback, AvatarImage } from "@/components/ui/avatar";
import { formatDistanceToNow } from "date-fns";
import { ptBR } from "date-fns/locale";
import { CheckCheck, Check } from "lucide-react";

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
  const isLastMessageFromMe = conversation.sender_id === currentUserId;

  const formatTime = (dateString: string) => {
    const date = new Date(dateString);
    const now = new Date();
    const diffInHours = (now.getTime() - date.getTime()) / (1000 * 60 * 60);
    
    if (diffInHours < 24) {
      return date.toLocaleTimeString('pt-BR', { hour: '2-digit', minute: '2-digit' });
    } else {
      return date.toLocaleDateString('pt-BR', { day: '2-digit', month: '2-digit' });
    }
  };

  const truncateMessage = (message: string, maxLength: number = 35) => {
    if (!message) return "Nova mensagem";
    return message.length > maxLength ? message.substring(0, maxLength) + "..." : message;
  };

  return (
    <div
      onClick={() => onSelect(otherUserId)}
      className={`
        group relative flex items-center px-4 py-3 cursor-pointer transition-all duration-300 ease-out
        hover:bg-card/60 hover:shadow-lg active:scale-[0.98] 
        ${conversation.unread_count > 0 ? 'bg-card/30' : ''}
      `}
    >
      {/* Avatar with enhanced styling */}
      <div className="relative flex-shrink-0">
        <Avatar className={`
          h-14 w-14 ring-2 ring-transparent transition-all duration-300
          ${conversation.unread_count > 0 ? 'ring-primary/30' : ''}
          group-hover:ring-primary/50
        `}>
          <AvatarImage 
            src={profile?.avatar_url} 
            className="object-cover"
          />
          <AvatarFallback className="bg-gradient-to-br from-primary/20 to-primary/10 text-primary font-semibold text-lg">
            {profile?.full_name?.[0]?.toUpperCase() || profile?.username?.[0]?.toUpperCase() || "U"}
          </AvatarFallback>
        </Avatar>
        
        {/* Online status indicator */}
        {profile?.availability_status === 'online' && (
          <div className="absolute -bottom-0.5 -right-0.5 h-4 w-4 rounded-full bg-green-500 ring-2 ring-background">
            <div className="h-full w-full rounded-full bg-green-400 animate-pulse" />
          </div>
        )}
      </div>

      {/* Message content */}
      <div className="flex-1 min-w-0 ml-4">
        <div className="flex justify-between items-start mb-1">
          <h3 className={`
            font-semibold text-base truncate max-w-[180px]
            ${conversation.unread_count > 0 ? 'text-foreground' : 'text-foreground/90'}
            group-hover:text-foreground transition-colors
          `}>
            {profile?.full_name || profile?.username || "Usuário"}
          </h3>
          
          <div className="flex items-center gap-1 ml-2">
            {/* Message status indicators */}
            {isLastMessageFromMe && (
              <div className="text-muted-foreground">
                {conversation.type === 'delivered' ? (
                  <CheckCheck className="h-3 w-3" />
                ) : (
                  <Check className="h-3 w-3" />
                )}
              </div>
            )}
            
            <span className={`
              text-xs whitespace-nowrap font-medium
              ${conversation.unread_count > 0 ? 'text-primary' : 'text-muted-foreground'}
            `}>
              {formatTime(conversation.last_message_time || conversation.created_at)}
            </span>
          </div>
        </div>
        
        <div className="flex justify-between items-center">
          <p className={`
            text-sm truncate max-w-[200px]
            ${conversation.unread_count > 0 ? 'text-foreground/80 font-medium' : 'text-muted-foreground'}
          `}>
            {truncateMessage(conversation.last_message || conversation.content)}
          </p>
          
          {/* Unread count badge */}
          {conversation.unread_count > 0 && (
            <div className="ml-2 bg-primary rounded-full min-w-[20px] h-5 px-1.5 flex items-center justify-center shadow-lg">
              <span className="text-xs text-primary-foreground font-bold">
                {conversation.unread_count > 99 ? '99+' : conversation.unread_count}
              </span>
            </div>
          )}
        </div>
      </div>

      {/* Hover effect overlay */}
      <div className="absolute inset-0 bg-gradient-to-r from-transparent to-primary/5 opacity-0 group-hover:opacity-100 transition-opacity duration-300 pointer-events-none" />
    </div>
  );
}
