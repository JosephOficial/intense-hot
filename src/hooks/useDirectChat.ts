import { useState, useEffect, useMemo, useCallback } from "react";
import { useUser } from "@supabase/auth-helpers-react";
import { supabase } from "@/integrations/supabase/client";
import { useToast } from "@/components/ui/use-toast";
import { Message } from "@/components/chat/types";
import { debounce } from "@/utils/performanceHelpers";

export function useDirectChat(userId: string | undefined) {
  const [messages, setMessages] = useState<Message[]>([]);
  const [messageCount, setMessageCount] = useState(0);
  const [profile, setProfile] = useState<any>(null);
  const [isLoading, setIsLoading] = useState(true);
  const [error, setError] = useState<Error | null>(null);
  const [onlineUsers] = useState(new Set<string>());
  const user = useUser();
  const { toast } = useToast();

  // Memoize userId to prevent unnecessary re-renders
  const memoizedUserId = useMemo(() => userId, [userId]);
  const memoizedCurrentUserId = useMemo(() => user?.id, [user?.id]);

  // Debounced fetch functions to prevent excessive API calls
  const debouncedFetchMessages = useMemo(
    () => debounce(async (targetUserId: string, currentUserId: string) => {
      try {
        // FIXED: Filter only messages between these two specific users
        const { data: messagesData, error: messagesError } = await supabase
          .from('direct_messages')
          .select('*')
          .or(
            `and(sender_id.eq.${currentUserId},receiver_id.eq.${targetUserId}),` +
            `and(sender_id.eq.${targetUserId},receiver_id.eq.${currentUserId})`
          )
          .order('created_at', { ascending: true });

        if (messagesError) throw messagesError;

        const formattedMessages: Message[] = (messagesData || []).map(msg => ({
          id: msg.id,
          content: msg.content || msg.file_url || '',
          sender: msg.sender_id,
          timestamp: new Date(msg.created_at).toISOString(),
          type: msg.type as Message["type"],
          profile: msg.profile_data as Message["profile"],
          replyTo: null,
          is_temporary: msg.is_temporary || false
        }));

        setMessages(formattedMessages);
        setMessageCount(formattedMessages.length);
      } catch (error) {
        console.error('Error fetching messages:', error);
        toast({
          title: "Erro",
          description: "Falha ao carregar mensagens",
          variant: "destructive",
        });
      }
    }, 300),
    [toast]
  );

  // Memoized fetch functions
  const fetchMessages = useCallback(async () => {
    if (!memoizedUserId || !memoizedCurrentUserId) return;
    await debouncedFetchMessages(memoizedUserId, memoizedCurrentUserId);
  }, [memoizedUserId, memoizedCurrentUserId, debouncedFetchMessages]);

  const fetchProfile = useCallback(async () => {
    if (!memoizedUserId) return;
    
    try {
      const { data, error } = await supabase
        .from('profiles')
        .select('*')
        .eq('user_id', memoizedUserId)
        .single();

      if (error) throw error;
      setProfile(data);
    } catch (error) {
      setError(error as Error);
    } finally {
      setIsLoading(false);
    }
  }, [memoizedUserId]);

  // Mark messages as read
  const markMessagesAsRead = useCallback(async () => {
    if (!memoizedUserId || !memoizedCurrentUserId) return;

    try {
      await supabase
        .from('direct_messages')
        .update({ read_at: new Date().toISOString() })
        .eq('sender_id', memoizedUserId)
        .eq('receiver_id', memoizedCurrentUserId)
        .is('read_at', null);
    } catch (error) {
      console.error('Error marking messages as read:', error);
    }
  }, [memoizedUserId, memoizedCurrentUserId]);

  // Setup effects with optimized dependencies
  useEffect(() => {
    if (!memoizedUserId || !memoizedCurrentUserId) return;

    fetchMessages();
    fetchProfile();
    markMessagesAsRead();
  }, [memoizedUserId, memoizedCurrentUserId, fetchMessages, fetchProfile, markMessagesAsRead]);

  // Separate effect for subscriptions to prevent recreation
  useEffect(() => {
    if (!memoizedUserId || !memoizedCurrentUserId) return;

    // Helper function to add a new message
    const addNewMessage = (payload: any) => {
      const newMessage: Message = {
        id: payload.new.id,
        content: payload.new.content || payload.new.file_url || '',
        sender: payload.new.sender_id,
        timestamp: new Date(payload.new.created_at).toISOString(),
        type: payload.new.type as Message["type"],
        profile: payload.new.profile_data as Message["profile"],
        replyTo: null,
        is_temporary: payload.new.is_temporary || false
      };
      setMessages(prev => {
        if (prev.some(m => m.id === newMessage.id)) return prev;
        return [...prev, newMessage];
      });
      setMessageCount(prev => prev + 1);
    };

    // Setup real-time subscription - listen for messages FROM the other user TO me
    const channel = supabase
      .channel(`direct_chat:${memoizedUserId}:${memoizedCurrentUserId}`)
      .on(
        'postgres_changes',
        {
          event: 'INSERT',
          schema: 'public',
          table: 'direct_messages',
          filter: `sender_id=eq.${memoizedUserId}`
        },
        async (payload) => {
          // Only add if this message is specifically for the current user
          if (payload.new.receiver_id === memoizedCurrentUserId) {
            addNewMessage(payload);
            // Mark as read immediately since user is viewing this chat
            markMessagesAsRead();
          }
        }
      )
      // Also listen for messages I send to this specific user (for real-time update)
      .on(
        'postgres_changes',
        {
          event: 'INSERT',
          schema: 'public',
          table: 'direct_messages',
          filter: `sender_id=eq.${memoizedCurrentUserId}`
        },
        async (payload) => {
          // Only add if this message is specifically for the target user
          if (payload.new.receiver_id === memoizedUserId) {
            addNewMessage(payload);
          }
        }
      )
      .on(
        'postgres_changes',
        {
          event: 'DELETE',
          schema: 'public',
          table: 'direct_messages'
        },
        () => {
          // Refetch messages on delete to get accurate state
          fetchMessages();
        }
      )
      .subscribe();

    return () => {
      supabase.removeChannel(channel);
    };
  }, [memoizedUserId, memoizedCurrentUserId, fetchMessages, markMessagesAsRead]);

  // Optimized sendMessage function with memoized dependencies
  const sendMessage = useCallback(async (content: string, type: string, fileUrl?: string, isTemporary?: boolean) => {
    if (!memoizedCurrentUserId || !memoizedUserId) return;

    try {
      // Buscar profile e verificar se é admin em paralelo
      const [profileResult, adminResult] = await Promise.all([
        supabase
          .from('profiles')
          .select('*')
          .eq('user_id', memoizedCurrentUserId)
          .single(),
        supabase
          .from('user_roles')
          .select('role, line_color, text_color')
          .eq('user_id', memoizedCurrentUserId)
          .eq('role', 'admin')
          .maybeSingle()
      ]);

      const profile = profileResult.data;
      const adminInfo = adminResult.data;

      // Incluir cores do admin no profile_data se for admin
      const profileDataWithAdmin = {
        ...profile,
        isAdmin: !!adminInfo,
        adminLineColor: adminInfo?.line_color || '#ff0000',
        adminTextColor: adminInfo?.text_color || '#ffffff'
      };

      const { error } = await supabase
        .from('direct_messages')
        .insert({
          content: type === 'text' || type === 'emoji' ? content : null,
          file_url: fileUrl || null,
          sender_id: memoizedCurrentUserId,
          receiver_id: memoizedUserId,
          type,
          profile_data: profileDataWithAdmin,
          is_temporary: isTemporary || false
        });

      if (error) throw error;
    } catch (error) {
      console.error('Error sending message:', error);
      toast({
        title: "Erro",
        description: "Falha ao enviar mensagem",
        variant: "destructive",
      });
    }
  }, [memoizedCurrentUserId, memoizedUserId, toast]);

  // Optimized refetchMessages function
  const refetchMessages = useCallback(async () => {
    await fetchMessages();
  }, [fetchMessages]);

  // Memoize return value to prevent unnecessary re-renders
  return useMemo(() => ({
    messages,
    messageCount,
    profile,
    onlineUsers,
    sendMessage,
    user,
    isLoading,
    error,
    refetchMessages
  }), [messages, messageCount, profile, onlineUsers, sendMessage, user, isLoading, error, refetchMessages]);
}