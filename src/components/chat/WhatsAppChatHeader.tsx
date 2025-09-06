import { Avatar, AvatarImage, AvatarFallback } from "@/components/ui/avatar";
import { Button } from "@/components/ui/button";
import { ArrowLeft, Phone, Video, MoreVertical, Users } from "lucide-react";
import { formatDistanceToNow } from "date-fns";
import { ptBR } from "date-fns/locale";

interface ConversationInfo {
  id: string;
  full_name?: string;
  avatar_url?: string;
  availability_status?: string;
  name?: string;
  image_url?: string;
  is_group: boolean;
  member_count?: number;
  updated_at?: string;
}

interface WhatsAppChatHeaderProps {
  conversation: ConversationInfo;
  onBack?: () => void;
}

export function WhatsAppChatHeader({ conversation, onBack }: WhatsAppChatHeaderProps) {
  const displayName = conversation.is_group 
    ? conversation.name 
    : conversation.full_name;
  
  const displayAvatar = conversation.is_group 
    ? conversation.image_url 
    : conversation.avatar_url;

  const isOnline = !conversation.is_group && conversation.availability_status === 'online';
  
  const getLastSeenText = () => {
    if (conversation.is_group) {
      return `${conversation.member_count || 0} membros`;
    }
    
    if (isOnline) {
      return 'online';
    }
    
    if (conversation.updated_at) {
      const lastSeen = formatDistanceToNow(new Date(conversation.updated_at), {
        addSuffix: true,
        locale: ptBR
      });
      return `visto por último ${lastSeen}`;
    }
    
    return 'offline';
  };

  return (
    <div className="whatsapp-header p-4 flex items-center gap-3">
      {/* Back button (mobile) */}
      {onBack && (
        <Button 
          variant="ghost" 
          size="icon" 
          onClick={onBack}
          className="text-muted-foreground hover:text-foreground md:hidden"
        >
          <ArrowLeft className="h-5 w-5" />
        </Button>
      )}

      {/* Avatar */}
      <div className="relative">
        <Avatar className="w-10 h-10">
          <AvatarImage src={displayAvatar} />
          <AvatarFallback className="bg-primary/20 text-primary">
            {displayName?.[0]?.toUpperCase() || '?'}
          </AvatarFallback>
        </Avatar>
        {!conversation.is_group && isOnline && (
          <div className="whatsapp-online-indicator"></div>
        )}
      </div>

      {/* Info */}
      <div className="flex-1 min-w-0">
        <h2 className="font-medium text-foreground truncate">
          {displayName || 'Usuário'}
        </h2>
        <p className="text-sm text-muted-foreground truncate">
          {getLastSeenText()}
        </p>
      </div>

      {/* Actions */}
      <div className="flex items-center gap-1">
        {!conversation.is_group && (
          <>
            <Button 
              variant="ghost" 
              size="icon" 
              className="text-muted-foreground hover:text-foreground"
              title="Chamada de voz"
            >
              <Phone className="h-5 w-5" />
            </Button>
            <Button 
              variant="ghost" 
              size="icon" 
              className="text-muted-foreground hover:text-foreground"
              title="Chamada de vídeo"
            >
              <Video className="h-5 w-5" />
            </Button>
          </>
        )}
        
        {conversation.is_group && (
          <Button 
            variant="ghost" 
            size="icon" 
            className="text-muted-foreground hover:text-foreground"
            title="Membros do grupo"
          >
            <Users className="h-5 w-5" />
          </Button>
        )}
        
        <Button 
          variant="ghost" 
          size="icon" 
          className="text-muted-foreground hover:text-foreground"
          title="Mais opções"
        >
          <MoreVertical className="h-5 w-5" />
        </Button>
      </div>
    </div>
  );
}