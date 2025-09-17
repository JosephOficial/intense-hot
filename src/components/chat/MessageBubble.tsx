import { cn } from "@/lib/utils";
import { Message } from "./types";
import { ImageMessage } from "./ImageMessage";
import { AudioMessage } from "./AudioMessage";
import { TextMessage } from "./TextMessage";
import { TemporaryMediaMessage } from "./TemporaryMediaMessage";
import { Reply } from "lucide-react";
import { Button } from "../ui/button";
import { Avatar, AvatarFallback, AvatarImage } from "../ui/avatar";
import { useNavigate } from "react-router-dom";
import { useToast } from "../ui/use-toast";
import { supabase } from "@/integrations/supabase/client";
import { useState } from "react";

interface MessageBubbleProps {
  message: Message;
  isOwnMessage: boolean;
  onReply: (message: Message) => void;
  currentUserId?: string;
}

export function MessageBubble({ message, isOwnMessage, onReply, currentUserId }: MessageBubbleProps) {
  const navigate = useNavigate();
  const { toast } = useToast();
  const [isCheckingProfile, setIsCheckingProfile] = useState(false);

  const handleProfileClick = async () => {
    if (!message.profile?.user_id || isCheckingProfile) return;
    
    setIsCheckingProfile(true);
    
    try {
      const { data: profile, error } = await supabase
        .from('profiles')
        .select('*')
        .eq('user_id', message.profile.user_id)
        .single();

      if (error) throw error;

      if (!profile) {
        toast({
          title: "Perfil não encontrado",
          description: "Este perfil foi excluído ou está fora da área",
          variant: "destructive",
        });
        return;
      }

      navigate(`/perfil/${message.profile.user_id}`);
    } catch (error) {
      console.error('Error checking profile:', error);
      toast({
        title: "Perfil indisponível",
        description: "Este perfil foi excluído ou está fora da área",
        variant: "destructive",
      });
    } finally {
      setIsCheckingProfile(false);
    }
  };

  return (
    <div className={cn(
      "flex w-full items-start space-x-2 mb-4 group",
      isOwnMessage ? "flex-row-reverse space-x-reverse" : "flex-row"
    )}>
      <Avatar 
        className="h-8 w-8 cursor-pointer hover:opacity-90 transition-opacity"
        onClick={handleProfileClick}
      >
        <AvatarImage src={message.profile?.avatar_url || ''} />
        <AvatarFallback>
          {message.profile?.full_name?.[0]?.toUpperCase()}
        </AvatarFallback>
      </Avatar>

      <div className={cn(
        "flex max-w-[70%] flex-col space-y-1 relative",
        isOwnMessage ? "items-end" : "items-start"
      )}>
        <Button
          variant="ghost"
          size="icon"
          className="absolute top-0 opacity-0 group-hover:opacity-100 transition-opacity"
          style={{ [isOwnMessage ? 'left' : 'right']: '-2rem' }}
          onClick={() => onReply(message)}
        >
          <Reply className="h-4 w-4" />
        </Button>

        <span className="text-sm font-medium text-primary cursor-pointer hover:underline" onClick={handleProfileClick}>
          {message.profile?.full_name || 'Anonymous'}
        </span>
        
        <div className={cn(
          "rounded-2xl px-3 py-2",
          isOwnMessage 
            ? "bg-[#ea384c] text-white" 
            : "bg-dark-lighter text-white"
        )}>
          {message.replyTo && (
            <div className="mb-1 rounded bg-black/20 px-2 py-1 text-sm">
              <span className="text-xs opacity-70">Resposta para:</span>
              <p className="truncate">{message.replyTo.content}</p>
            </div>
          )}
          
          {(() => {
            // Detecta mídia temporária por múltiplos sinais: URL, flag ou tipo
            const contentUrl = message.content || message.file_url || '';
            const isTemporaryByUrl = contentUrl.includes('/temporary/');
            const isTemporaryByFlag = Boolean((message as any).is_temporary);
            const isTempType = message.type === 'temporary_image' || message.type === 'temporary_video';
            const isTemporaryMedia = isTemporaryByUrl || isTemporaryByFlag || isTempType;

            const isImageType = message.type === 'image' || message.type === 'temporary_image';
            const isVideoType = message.type === 'video' || message.type === 'temporary_video';
            
            if (isTemporaryMedia && currentUserId && (isImageType || isVideoType)) {
              return <TemporaryMediaMessage message={message} currentUserId={currentUserId} />;
            }

            if (isImageType) {
              return <ImageMessage message={message} />;
            }

            if (isVideoType) {
              return (
                <video
                  src={contentUrl}
                  controls
                  className="max-w-[300px] rounded-lg"
                />
              );
            }

            return null;
          })()}
          {message.type === "audio" && <AudioMessage message={message} />}
          {message.type === "gif" && (
            <img
              src={message.content}
              alt="GIF"
              className="max-h-48 rounded-lg"
              style={{ display: 'block' }}
            />
          )}
          {(message.type === "text" || message.type === "emoji") && (
            <TextMessage message={message} />
          )}
        </div>

        <span className="text-xs text-gray-400">
          {new Date(message.timestamp).toLocaleTimeString([], { 
            hour: '2-digit', 
            minute: '2-digit'
          })}
        </span>
      </div>
    </div>
  );
}
