import { useNavigate, useParams } from "react-router-dom";
import { DirectChatHeader } from "./DirectChatHeader";
import { DirectChatContent } from "./DirectChatContent";
import { DirectChatSettings } from "./DirectChatSettings";
import { useDirectChat } from "@/hooks/useDirectChat";
import { Loader2 } from "lucide-react";
import { supabase } from "@/integrations/supabase/client";
import { useToast } from "@/components/ui/use-toast";
import { useState } from "react";

export function DirectChat() {
  const { userId } = useParams();
  const navigate = useNavigate();
  const { toast } = useToast();
  const [showSettings, setShowSettings] = useState(false);
  const [temporaryMessagesEnabled, setTemporaryMessagesEnabled] = useState(false);
  
  const { 
    messages, 
    messageCount, 
    profile, 
    onlineUsers, 
    sendMessage,
    user,
    isLoading,
    error,
    refetchMessages 
  } = useDirectChat(userId);

  const handleClearMessages = async () => {
    if (!user?.id || !userId) return;

    try {
      const { error } = await supabase
        .from('direct_messages')
        .delete()
        .or(`and(sender_id.eq.${user.id},receiver_id.eq.${userId}),and(sender_id.eq.${userId},receiver_id.eq.${user.id})`);

      if (error) throw error;
      
      await refetchMessages();
      
      toast({
        title: "Sucesso",
        description: "Todas as mensagens foram apagadas",
      });
    } catch (error) {
      console.error('Error clearing messages:', error);
      toast({
        title: "Erro",
        description: "Falha ao limpar mensagens",
        variant: "destructive",
      });
    }
  };

  if (isLoading) {
    return (
      <div className="flex h-screen items-center justify-center bg-dark">
        <Loader2 className="h-8 w-8 animate-spin text-primary" />
      </div>
    );
  }

  if (error || !profile) {
    return (
      <div className="flex h-screen flex-col items-center justify-center bg-dark text-white">
        <p className="text-xl">Usuário não encontrado ou indisponível</p>
        <p className="text-gray-400">O perfil que você procura não existe</p>
      </div>
    );
  }

  return (
    <div className="flex h-screen flex-col bg-dark">
      <DirectChatHeader
        name={profile.full_name || profile.username || "Chat"}
        avatarUrl={profile.avatar_url}
        backgroundUrl={(profile as any).conversation_background_url}
        isOnline={userId ? onlineUsers.has(userId) : false}
        onOpenSettings={() => setShowSettings(true)}
        onAvatarClick={() => userId && navigate(`/perfil/${userId}`)}
      />

      <DirectChatSettings
        open={showSettings}
        onOpenChange={setShowSettings}
        temporaryMessagesEnabled={temporaryMessagesEnabled}
        onToggleTemporary={(enabled) => {
          setTemporaryMessagesEnabled(enabled);
          toast({
            title: enabled ? "Mensagens temporárias ativadas" : "Mensagens temporárias desativadas",
            description: enabled 
              ? "As mensagens serão apagadas após 9 segundos"
              : "As mensagens não serão mais apagadas automaticamente"
          });
        }}
      />

      <DirectChatContent 
        messages={messages}
        userId={user?.id}
        onSendMessage={sendMessage}
      />
    </div>
  );
}