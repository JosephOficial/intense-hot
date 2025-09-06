import { Avatar, AvatarImage, AvatarFallback } from "@/components/ui/avatar";
import { Badge } from "@/components/ui/badge";
import { Check, CheckCheck } from "lucide-react";
import { formatDistanceToNow } from "date-fns";
import { ptBR } from "date-fns/locale";

interface Conversation {
  id: string;
  profile_data: {
    full_name: string;
    avatar_url: string;
    availability_status: string;
  };
  group_name?: string;
  group_image_url?: string;
  is_group: boolean;
  last_message: string;
  last_message_time: string;
  unread_count: number;
  read_at?: string;
  sender_id: string;
}

interface WhatsAppConversationItemProps {
  conversation: Conversation;
  isSelected: boolean;
  onClick: () => void;
}

export function WhatsAppConversationItem({ 
  conversation, 
  isSelected, 
  onClick 
}: WhatsAppConversationItemProps) {
  const displayName = conversation.is_group 
    ? conversation.group_name 
    : conversation.profile_data?.full_name;
  
  const displayAvatar = conversation.is_group 
    ? conversation.group_image_url 
    : conversation.profile_data?.avatar_url;

  const isOnline = conversation.profile_data?.availability_status === 'online';
  
  const timeAgo = formatDistanceToNow(new Date(conversation.last_message_time), {
    addSuffix: false,
    locale: ptBR
  });

  const truncateMessage = (message: string, maxLength: number = 40) => {
    return message.length > maxLength 
      ? message.substring(0, maxLength) + '...' 
      : message;
  };

  return (
    <div
      className={`whatsapp-conversation-item p-4 cursor-pointer ${
        isSelected ? 'active' : ''
      }`}
      onClick={onClick}
    >
      <div className="flex items-center gap-3">
        {/* Avatar */}
        <div className="relative">
          <Avatar className="w-12 h-12">
            <AvatarImage src={displayAvatar} />
            <AvatarFallback className="bg-primary/20 text-primary">
              {displayName?.[0]?.toUpperCase() || '?'}
            </AvatarFallback>
          </Avatar>
          {!conversation.is_group && isOnline && (
            <div className="whatsapp-online-indicator"></div>
          )}
        </div>

        {/* Content */}
        <div className="flex-1 min-w-0">
          <div className="flex items-center justify-between mb-1">
            <h3 className="font-medium text-foreground truncate">
              {displayName || 'Usuário'}
            </h3>
            <span className="text-xs text-muted-foreground flex-shrink-0">
              {timeAgo}
            </span>
          </div>
          
          <div className="flex items-center justify-between">
            <div className="flex items-center gap-1 min-w-0 flex-1">
              {/* Status ticks for sent messages */}
              {conversation.sender_id && (
                <div className="flex-shrink-0">
                  {conversation.read_at ? (
                    <CheckCheck className="w-4 h-4 whatsapp-status-tick read" />
                  ) : (
                    <Check className="w-4 h-4 whatsapp-status-tick" />
                  )}
                </div>
              )}
              
              <p className="text-sm text-muted-foreground truncate">
                {truncateMessage(conversation.last_message || 'Mídia')}
              </p>
            </div>

            {/* Unread count */}
            {conversation.unread_count > 0 && (
              <Badge className="whatsapp-unread-badge ml-2 text-xs">
                {conversation.unread_count > 99 ? '99+' : conversation.unread_count}
              </Badge>
            )}
          </div>
        </div>
      </div>
    </div>
  );
}