import { cn } from "@/lib/utils";
import { Message } from "./types";
import { ImageMessage } from "./ImageMessage";
import { AudioMessage } from "./AudioMessage";
import { TextMessage } from "./TextMessage";
import { Reply, Heart } from "lucide-react";
import { Button } from "../ui/button";
import { Avatar, AvatarFallback, AvatarImage } from "../ui/avatar";
import { useNavigate } from "react-router-dom";
import { useToast } from "../ui/use-toast";
import { supabase } from "@/integrations/supabase/client";
import { useState } from "react";

interface MessageBubbleProps {
  message: Message;
  isOwnMessage: boolean;
  onReply: () => void;
}

export function MessageBubble({ message, isOwnMessage, onReply }: MessageBubbleProps) {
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
        .maybeSingle();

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
    <div
      className={cn(
        "flex w-full items-start space-x-2 mb-4 message-bubble group",
        isOwnMessage ? "flex-row-reverse space-x-reverse" : "flex-row"
      )}
    >
      <div 
        className="relative flex-shrink-0 cursor-pointer" 
        onClick={handleProfileClick}
      >
        <Avatar className="h-8 w-8">
          <AvatarImage src={message.profile?.avatar_url || ''} />
          <AvatarFallback>
            {message.profile?.full_name?.[0]?.toUpperCase()}
          </AvatarFallback>
        </Avatar>

        {message.profile?.is_couple && message.profile?.partner_avatar_url && (
          <div className="absolute -right-1 -bottom-1">
            <Avatar className="h-8 w-8 border-2 border-dark">
              <AvatarImage src={message.profile.partner_avatar_url} />
              <AvatarFallback>
                {message.profile.partner_name?.[0]?.toUpperCase()}
              </AvatarFallback>
            </Avatar>
            <Heart className="absolute -bottom-1 -right-1 h-3 w-3 text-red-500 fill-red-500" />
          </div>
        )}
      </div>

      <div className={cn(
        "flex max-w-[70%] flex-col",
        isOwnMessage ? "items-end" : "items-start"
      )}>
        <div className={cn(
          "rounded-2xl px-3 py-2 transition-all duration-200",
          isOwnMessage 
            ? "bg-primary text-white" 
            : "bg-dark-lighter text-white"
        )}>
          {!isOwnMessage && (
            <p className="text-xs text-gray-400 mb-1">
              {message.profile?.full_name}
            </p>
          )}
          
          {message.replyTo && (
            <div className="mb-1 rounded bg-black/20 px-2 py-1 text-sm">
              <span className="text-xs text-gray-400">Resposta para:</span>
              <p className="truncate">{message.replyTo}</p>
            </div>
          )}
          
          {message.type === "image" && <ImageMessage message={message} />}
          {message.type === "audio" && <AudioMessage message={message} />}
          {(message.type === "text" || message.type === "emoji") && (
            <TextMessage message={message} />
          )}
          
          <span className="ml-2 text-xs opacity-70 float-right">
            {new Date(message.timestamp).toLocaleTimeString()}
          </span>
        </div>

        <Button
          variant="ghost"
          size="sm"
          className="opacity-0 group-hover:opacity-100 transition-opacity text-gray-400 hover:text-white -mt-2"
          onClick={onReply}
        >
          <Reply className="h-4 w-4" />
        </Button>
      </div>
    </div>
  );
}