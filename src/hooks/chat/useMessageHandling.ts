import { supabase } from "@/integrations/supabase/client";
import { useToast } from "@/components/ui/use-toast";
import { Message } from "@/components/chat/types";
import { User } from "@supabase/supabase-js";
import { useQueryClient } from "@tanstack/react-query";
import { Dispatch, SetStateAction } from "react";
import { Database } from "@/integrations/supabase/types";

type Profile = Database['public']['Tables']['profiles']['Row'];

export function useMessageHandling(
  groupId: string,
  user: User | null,
  setMessages: Dispatch<SetStateAction<Message[]>>,
  setMessageCount: Dispatch<SetStateAction<number>>,
  setReplyTo: Dispatch<SetStateAction<Message | null>>
) {
  const { toast } = useToast();
  const queryClient = useQueryClient();

  const handleSendMessage = async (content: string, type: string, fileUrl?: string, isTemporary?: boolean, highlightPeppers?: number) => {
    if (!user) {
      console.error("[useMessageHandling] No user found");
      toast({
        title: "Erro",
        description: "Você precisa estar logado para enviar mensagens",
        variant: "destructive",
      });
      return;
    }

    console.log("[useMessageHandling] Sending message:", { content, type, groupId, userId: user.id });

    try {
      // Buscar profile e verificar se é admin em paralelo
      const [profileResult, adminResult] = await Promise.all([
        supabase
          .from('profiles')
          .select('*')
          .eq('user_id', user.id)
          .maybeSingle(),
        supabase
          .from('user_roles')
          .select('role, line_color, text_color')
          .eq('user_id', user.id)
          .eq('role', 'admin')
          .maybeSingle()
      ]);

      if (profileResult.error) {
        console.error("[useMessageHandling] Profile error:", profileResult.error);
        throw profileResult.error;
      }

      const profile = profileResult.data;
      const adminInfo = adminResult.data;

      if (!profile) {
        console.error("[useMessageHandling] No profile found for user");
        toast({
          title: "Erro",
          description: "Perfil não encontrado",
          variant: "destructive",
        });
        return;
      }

      // Tipos que são apenas texto
      const isTextType = type === 'text' || type === 'emoji' || type === 'msn_emoticon';
      
      // Tipos que são arquivos de mídia (incluindo figurinhas)
      const isMediaType = ['image', 'video', 'audio', 'gif', 'temporary_image', 'temporary_video', 'premium_emoticon', 'custom_sticker'].includes(type);

      // Incluir cores do admin no profile_data se for admin
      const profileDataWithAdmin = {
        ...profile,
        isAdmin: !!adminInfo,
        adminLineColor: adminInfo?.line_color || '#ff0000',
        adminTextColor: adminInfo?.text_color || '#ffffff'
      };

      const messageData = {
        content: isTextType ? content : (fileUrl || content),
        group_id: groupId,
        room_id: groupId,
        user_id: user.id,
        type,
        profile_data: profileDataWithAdmin,
        reply_to: null,
        file_url: isMediaType ? (fileUrl || content) : null,
        is_temporary: isTemporary || false
      };

      console.log("[useMessageHandling] Message data to insert:", messageData);

      const { data: message, error: messageError } = await supabase
        .from('messages')
        .insert(messageData)
        .select()
        .maybeSingle();

      if (messageError) {
        console.error("[useMessageHandling] Insert error:", messageError);
        throw messageError;
      }
      
      if (!message) {
        throw new Error('Mensagem não foi criada');
      }

      console.log("[useMessageHandling] Message sent successfully:", message);

      // O destaque é cobrado no servidor; se falhar, a mensagem fica enviada sem destaque.
      let highlighted: number | null = null;
      if (highlightPeppers) {
        const { error: highlightError } = await (supabase as any).rpc("highlight_message", {
          _message_id: message.id,
          _peppers: highlightPeppers,
        });
        if (highlightError) {
          console.error("[useMessageHandling] Highlight error:", highlightError);
          toast({
            title: "Mensagem enviada sem destaque",
            description: "Não foi possível destacar e nenhuma pimenta foi descontada.",
            variant: "destructive",
          });
        } else {
          highlighted = highlightPeppers;
        }
        queryClient.invalidateQueries({ queryKey: ["pepper-wallet"] });
      }

      // Add message immediately to local state for instant feedback
      const newMessage: Message = {
        id: message.id,
        content: message.content || message.file_url || '',
        sender: message.user_id,
        timestamp: new Date(message.created_at).toISOString(),
        type: message.type as Message["type"],
        profile: typeof message.profile_data === 'string' ? JSON.parse(message.profile_data) : (message.profile_data as any),
        replyTo: null,
        is_temporary: message.is_temporary || false,
        highlightPeppers: highlighted
      };

      setMessages(prev => {
        // Check if message already exists to avoid duplicates
        if (prev.some(m => m.id === newMessage.id)) {
          // Pode ter chegado antes pelo tempo real, ainda sem o destaque
          return highlighted ? prev.map(m => m.id === newMessage.id ? { ...m, highlightPeppers: highlighted } : m) : prev;
        }
        return [...prev, newMessage];
      });
      setMessageCount(prev => prev + 1);
      setReplyTo(null);

    } catch (error) {
      console.error('Error sending message:', error);
      toast({
        title: "Erro",
        description: `Falha ao enviar mensagem: ${error.message || 'Erro desconhecido'}`,
        variant: "destructive",
      });
    }
  };

  return { handleSendMessage };
}