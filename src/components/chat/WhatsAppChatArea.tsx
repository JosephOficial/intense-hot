import { useState, useEffect, useRef } from "react";
import { supabase } from "@/integrations/supabase/client";
import { WhatsAppChatHeader } from "./WhatsAppChatHeader";
import { WhatsAppMessageList } from "./WhatsAppMessageList";
import { WhatsAppChatInput } from "./WhatsAppChatInput";
import { useToast } from "@/components/ui/use-toast";

interface Message {
  id: string;
  content: string;
  sender_id: string;
  receiver_id?: string;
  group_id?: string;
  created_at: string;
  type: string;
  file_url?: string;
  profile_data: {
    full_name: string;
    avatar_url: string;
  };
}

interface WhatsAppChatAreaProps {
  conversationId: string;
  onBack?: () => void;
}

export function WhatsAppChatArea({ conversationId, onBack }: WhatsAppChatAreaProps) {
  const [messages, setMessages] = useState<Message[]>([]);
  const [loading, setLoading] = useState(true);
  const [conversationInfo, setConversationInfo] = useState<any>(null);
  const [currentUser, setCurrentUser] = useState<any>(null);
  const [isTyping, setIsTyping] = useState(false);
  const messagesEndRef = useRef<HTMLDivElement>(null);
  const { toast } = useToast();

  useEffect(() => {
    fetchCurrentUser();
    fetchConversationInfo();
    fetchMessages();
    subscribeToMessages();
    markMessagesAsRead();
  }, [conversationId]);

  useEffect(() => {
    scrollToBottom();
  }, [messages]);

  const fetchCurrentUser = async () => {
    const { data: { user } } = await supabase.auth.getUser();
    if (user) {
      const { data: profile } = await supabase
        .from('profiles')
        .select('*')
        .eq('user_id', user.id)
        .single();
      setCurrentUser({ ...user, profile });
    }
  };

  const fetchConversationInfo = async () => {
    try {
      // Verificar se é um grupo ou conversa direta
      const { data: groupData } = await supabase
        .from('user_groups')
        .select('*')
        .eq('id', conversationId)
        .single();

      if (groupData) {
        setConversationInfo({ ...groupData, is_group: true });
      } else {
        // É uma conversa direta
        const { data: profileData } = await supabase
          .from('profiles')
          .select('*')
          .eq('user_id', conversationId)
          .single();
        
        if (profileData) {
          setConversationInfo({ ...profileData, is_group: false });
        }
      }
    } catch (error) {
      console.error('Error fetching conversation info:', error);
    }
  };

  const fetchMessages = async () => {
    try {
      setLoading(true);
      const { data: { user } } = await supabase.auth.getUser();
      if (!user) return;

      let messagesData: any[] = [];

      // Verificar se é um grupo
      const { data: groupData } = await supabase
        .from('user_groups')
        .select('id')
        .eq('id', conversationId)
        .single();

      if (groupData) {
        // Buscar mensagens do grupo
        const { data, error } = await supabase
          .from('group_messages')
          .select(`
            *,
            profiles!group_messages_user_id_fkey(*)
          `)
          .eq('group_id', conversationId)
          .order('created_at', { ascending: true });

        if (error) throw error;
        messagesData = data || [];
      } else {
        // Buscar mensagens diretas
        const { data, error } = await supabase
          .from('direct_messages')
          .select(`
            *,
            sender_profile:profiles!direct_messages_sender_id_fkey(*),
            receiver_profile:profiles!direct_messages_receiver_id_fkey(*)
          `)
          .or(`and(sender_id.eq.${user.id},receiver_id.eq.${conversationId}),and(sender_id.eq.${conversationId},receiver_id.eq.${user.id})`)
          .order('created_at', { ascending: true });

        if (error) throw error;
        
        messagesData = (data || []).map(msg => ({
          ...msg,
          profiles: msg.sender_profile
        }));
      }

      // Processar mensagens para o formato esperado
      const processedMessages = messagesData.map(msg => ({
        id: msg.id,
        content: msg.content,
        sender_id: msg.sender_id || msg.user_id,
        receiver_id: msg.receiver_id,
        group_id: msg.group_id,
        created_at: msg.created_at,
        type: msg.type || msg.message_type || 'text',
        file_url: msg.file_url,
        profile_data: {
          full_name: msg.profiles?.full_name || 'Usuário',
          avatar_url: msg.profiles?.avatar_url
        }
      }));

      setMessages(processedMessages);
    } catch (error) {
      console.error('Error fetching messages:', error);
      toast({
        title: "Erro",
        description: "Não foi possível carregar as mensagens",
        variant: "destructive",
      });
    } finally {
      setLoading(false);
    }
  };

  const subscribeToMessages = () => {
    const directChannel = supabase
      .channel(`direct_chat_${conversationId}`)
      .on('postgres_changes', {
        event: 'INSERT',
        schema: 'public',
        table: 'direct_messages',
        filter: `or(and(sender_id.eq.${currentUser?.id},receiver_id.eq.${conversationId}),and(sender_id.eq.${conversationId},receiver_id.eq.${currentUser?.id}))`
      }, () => {
        fetchMessages();
      })
      .subscribe();

    const groupChannel = supabase
      .channel(`group_chat_${conversationId}`)
      .on('postgres_changes', {
        event: 'INSERT',
        schema: 'public',
        table: 'group_messages',
        filter: `group_id.eq.${conversationId}`
      }, () => {
        fetchMessages();
      })
      .subscribe();

    return () => {
      supabase.removeChannel(directChannel);
      supabase.removeChannel(groupChannel);
    };
  };

  const markMessagesAsRead = async () => {
    try {
      const { data: { user } } = await supabase.auth.getUser();
      if (!user) return;

      // Marcar mensagens diretas como lidas
      await supabase
        .from('direct_messages')
        .update({ read_at: new Date().toISOString() })
        .eq('sender_id', conversationId)
        .eq('receiver_id', user.id)
        .is('read_at', null);
    } catch (error) {
      console.error('Error marking messages as read:', error);
    }
  };

  const handleSendMessage = async (content: string, type: string = 'text', fileUrl?: string) => {
    try {
      const { data: { user } } = await supabase.auth.getUser();
      if (!user || !content.trim() && !fileUrl) return;

      // Verificar se é um grupo ou conversa direta
      const isGroup = conversationInfo?.is_group;

      if (isGroup) {
        // Enviar mensagem para grupo
        const { error } = await supabase
          .from('group_messages')
          .insert({
            group_id: conversationId,
            user_id: user.id,
            content: content.trim(),
            message_type: type,
            file_url: fileUrl,
          });

        if (error) throw error;
      } else {
        // Enviar mensagem direta
        const { error } = await supabase
          .from('direct_messages')
          .insert({
            sender_id: user.id,
            receiver_id: conversationId,
            content: content.trim(),
            type: type,
            file_url: fileUrl,
          });

        if (error) throw error;
      }

      // Scroll to bottom after sending
      setTimeout(() => scrollToBottom(), 100);

    } catch (error) {
      console.error('Error sending message:', error);
      toast({
        title: "Erro",
        description: "Não foi possível enviar a mensagem",
        variant: "destructive",
      });
    }
  };

  const scrollToBottom = () => {
    messagesEndRef.current?.scrollIntoView({ behavior: 'smooth' });
  };

  if (!conversationInfo) {
    return (
      <div className="flex items-center justify-center h-full">
        <div className="animate-spin w-8 h-8 border-2 border-primary border-t-transparent rounded-full"></div>
      </div>
    );
  }

  return (
    <div className="flex flex-col h-full whatsapp-chat-area">
      {/* Header */}
      <WhatsAppChatHeader 
        conversation={conversationInfo}
        onBack={onBack}
      />

      {/* Messages */}
      <div className="flex-1 overflow-hidden">
        <WhatsAppMessageList 
          messages={messages}
          currentUserId={currentUser?.id}
          loading={loading}
          isTyping={isTyping}
        />
        <div ref={messagesEndRef} />
      </div>

      {/* Input */}
      <WhatsAppChatInput 
        onSendMessage={handleSendMessage}
        conversationId={conversationId}
      />
    </div>
  );
}