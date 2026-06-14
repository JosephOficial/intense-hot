
import { memo, useEffect, useState, useCallback, useMemo, useRef } from "react";
import { useChatRoom } from "@/hooks/useChatRoom";
import { ChatHeader } from "./chat/ChatHeader";
import { ChatRoomContent } from "./chat/ChatRoomContent";
import { useToast } from "./ui/use-toast";
import { supabase } from "@/integrations/supabase/client";
import { FloatingPlayButton } from "./chat/FloatingPlayButton";
import { CountdownOverlay } from "./chat/CountdownOverlay";
import { useSharedCountdown } from "@/hooks/useSharedCountdown";
import { RoomSettings } from "./chat/RoomSettings";
import { useUserProfile } from "@/contexts/UserProfileContext";
import { PremiumBlurOverlay } from "./chat/PremiumBlurOverlay";

interface ChatRoomProps {
  roomId?: string;
  groupId: string;
  groupName: string;
  isPremiumLocked?: boolean;
  onPremiumUnlocked?: () => void;
}

interface UserStatus {
  isTyping: boolean;
  isRecording: boolean;
}

interface PresenceState {
  presence_ref: string;
  user_id: string;
  online_at: string;
  isTyping: boolean;
  isRecording: boolean;
}

export const ChatRoom = memo(function ChatRoom({ roomId, groupId, groupName, isPremiumLocked, onPremiumUnlocked }: ChatRoomProps) {
  const { profile } = useUserProfile();
  const lastSeenIntervalRef = useRef<ReturnType<typeof setInterval> | null>(null);

  const {
    messages,
    messageCount,
    onlineUsers,
    replyTo,
    setReplyTo,
    handleSendMessage,
    user,
    refetchMessages,
    isLoading
  } = useChatRoom(groupId);

  const { toast } = useToast();
  const [userStatus, setUserStatus] = useState<UserStatus>({
    isTyping: false,
    isRecording: false
  });
  const [showSettings, setShowSettings] = useState(false);
  const [isCreator, setIsCreator] = useState(false);

  // Usar o hook de countdown compartilhado
  const { showCountdown, remainingTime, hideCountdown, startCountdown } = useSharedCountdown(groupId);

  // UPSERT room_visitors ao entrar e atualizar last_seen_at periodicamente
  useEffect(() => {
    if (!user?.id || !profile) return;

    const upsertVisitor = async () => {
      try {
        await supabase.from("room_visitors").upsert({
          group_id: groupId,
          user_id: user.id,
          avatar_url: profile.avatar_url,
          full_name: profile.full_name,
          last_seen_at: new Date().toISOString()
        }, { onConflict: 'group_id,user_id' });
      } catch (error) {
        console.error("[ChatRoom] Error upserting room_visitors:", error);
      }
    };

    // Upsert imediatamente ao entrar
    upsertVisitor();

    // Atualizar last_seen_at a cada 30 segundos
    lastSeenIntervalRef.current = setInterval(upsertVisitor, 30000);

    return () => {
      if (lastSeenIntervalRef.current) {
        clearInterval(lastSeenIntervalRef.current);
      }
    };
  }, [user?.id, groupId, profile]);

  // Chave para armazenar membros das salas no storage
  const ROOM_MEMBERS_KEY = 'room_members_registry';

  // Função para obter o registro de membros
  const getMembersRegistry = useCallback(() => {
    try {
      const stored = localStorage.getItem(ROOM_MEMBERS_KEY);
      return stored ? JSON.parse(stored) : {};
    } catch {
      return {};
    }
  }, []);

  // Função para salvar o registro de membros
  const saveMembersRegistry = useCallback((registry: Record<string, Record<string, { oderId: string; joinedAt: string }>>) => {
    localStorage.setItem(ROOM_MEMBERS_KEY, JSON.stringify(registry));
    window.dispatchEvent(new StorageEvent('storage', {
      key: ROOM_MEMBERS_KEY,
      newValue: JSON.stringify(registry)
    }));
  }, []);

  // Verificar se o usuário é o criador da sala
  useEffect(() => {
    let presenceChannelCover: ReturnType<typeof supabase.channel> | null = null;
    let presenceChannelGroup: ReturnType<typeof supabase.channel> | null = null;
    let isMounted = true;
    
    const checkCreatorAndJoinRoom = async () => {
      if (!user?.id || !profile) return;
      
      try {
        const { data } = await supabase
          .from('user_rooms')
          .select('creator_id')
          .eq('id', roomId || groupId)
          .single();
        
        if (!isMounted) return;
        setIsCreator(data?.creator_id === user.id);

        // Adicionar usuário ao registro de membros local
        const registry = getMembersRegistry();
        
        if (!registry[groupId]) {
          registry[groupId] = {};
        }
        
        registry[groupId][user.id] = {
          oderId: user.id,
          joinedAt: new Date().toISOString()
        };
        
        saveMembersRegistry(registry);

        const presencePayload = {
          user_id: user.id,
          avatar_url: profile.avatar_url,
          full_name: profile.full_name,
          joined_at: new Date().toISOString()
        };

        // Canal 1: Presença para a CAPA da sala (ChatRoomCard usa roomId)
        const coverPresenceRoomId = roomId || groupId;
        presenceChannelCover = supabase.channel(`presence_room_${coverPresenceRoomId}`, {
          config: { presence: { key: user.id } }
        });
        
        presenceChannelCover
          .on('presence', { event: 'sync' }, () => {})
          .subscribe(async (status) => {
            if (status === 'SUBSCRIBED' && isMounted) {
              await presenceChannelCover?.track({
                ...presencePayload,
                room_id: coverPresenceRoomId
              });
            }
          });

        // Canal 2: Presença para a LISTA de grupos (GroupList usa groupId)
        // Só criar se groupId for diferente de roomId
        if (groupId !== coverPresenceRoomId) {
          presenceChannelGroup = supabase.channel(`presence_room_${groupId}`, {
            config: { presence: { key: user.id } }
          });
          
          presenceChannelGroup
            .on('presence', { event: 'sync' }, () => {})
            .subscribe(async (status) => {
              if (status === 'SUBSCRIBED' && isMounted) {
                await presenceChannelGroup?.track({
                  ...presencePayload,
                  room_id: groupId
                });
              }
            });
        }
      } catch (error) {
        console.error('[ChatRoom] Error setting up presence:', error);
      }
    };
    
    checkCreatorAndJoinRoom();
    
    return () => {
      isMounted = false;
      if (presenceChannelCover) {
        presenceChannelCover.untrack();
        supabase.removeChannel(presenceChannelCover);
      }
      if (presenceChannelGroup) {
        presenceChannelGroup.untrack();
        supabase.removeChannel(presenceChannelGroup);
      }
    };
  }, [user?.id, groupId, roomId, getMembersRegistry, saveMembersRegistry, profile]);

  // Memoize clear messages handler
  const handleClearMessages = useCallback(async () => {
    try {
      const { error } = await supabase
        .from('messages')
        .delete()
        .eq('room_id', groupId);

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
  }, [groupId, refetchMessages, toast]);

  // Handler para quando a contagem regressiva terminar
  const handleCountdownComplete = useCallback(async () => {
    try {
      // Apaga todas as mensagens desta sala
      const { error } = await supabase
        .from('messages')
        .delete()
        .eq('room_id', groupId);

      if (error) {
        console.error('[ChatRoom] Erro ao apagar mensagens:', error);
        throw error;
      }

      await refetchMessages();
      await hideCountdown();

      toast({
        title: "Mensagens Limpas",
        description: "Todas as mensagens da sala foram removidas automaticamente",
      });
    } catch (error) {
      console.error('[ChatRoom] Erro na limpeza automática:', error);
      await hideCountdown();
    }
  }, [groupId, refetchMessages, hideCountdown, toast]);

  // Memoize reply handlers
  const handleReply = useCallback((message: any) => {
    setReplyTo(message);
  }, [setReplyTo]);

  const handleCancelReply = useCallback(() => {
    setReplyTo(null);
  }, [setReplyTo]);

  useEffect(() => {
    const channel = supabase.channel(`room_${groupId}`)
      .on('presence', { event: 'sync' }, () => {
        const state = channel.presenceState();
        const presences = Object.values(state).flat() as PresenceState[];

        const activeUser = presences.find((presence) =>
          presence.isTyping || presence.isRecording
        );

        if (activeUser) {
          setUserStatus({
            isTyping: activeUser.isTyping || false,
            isRecording: activeUser.isRecording || false
          });
        } else {
          setUserStatus({
            isTyping: false,
            isRecording: false
          });
        }
      })
      .on(
        'postgres_changes',
        {
          event: '*',
          schema: 'public',
          table: 'messages',
          filter: `room_id=eq.${groupId}`
        },
        () => {
          refetchMessages();
        }
      )
      .subscribe(async (status) => {
        if (status === 'SUBSCRIBED') {
          await refetchMessages();
          
          // Track user presence only when they actually enter the room
          const { data: { user } } = await supabase.auth.getUser();
          if (!user) return;

          const { data: profile } = await supabase
            .from('profiles')
            .select('*')
            .eq('user_id', user.id)
            .single();

          await channel.track({
            user_id: user.id,
            profile_data: profile,
            online_at: new Date().toISOString(),
            isTyping: false,
            isRecording: false
          });
        }
      });

    return () => {
      channel.unsubscribe();
    };
  }, [groupId, refetchMessages]);

  return (
    <div className="flex h-screen flex-col bg-dark relative">
      <FloatingPlayButton />

      {showCountdown && (
        <CountdownOverlay 
          onComplete={handleCountdownComplete}
          startFrom={remainingTime}
        />
      )}

      <ChatHeader 
        groupName={groupName}
        onlineUsers={onlineUsers}
        messageCount={messageCount}
        onClearMessages={handleClearMessages}
        userStatus={userStatus}
        onOpenSettings={() => setShowSettings(true)}
        showSettings={isCreator}
        roomId={groupId}
      />

      <RoomSettings
        open={showSettings}
        onOpenChange={setShowSettings}
        roomId={groupId}
        isCreator={isCreator}
        onStartCountdown={startCountdown}
      />

      <ChatRoomContent 
        messages={messages}
        userId={user?.id}
        replyTo={replyTo}
        onReply={handleReply}
        onSendMessage={handleSendMessage}
        onCancelReply={handleCancelReply}
        groupId={groupId}
        isLoading={isLoading}
        scope="room"
      />

      {isPremiumLocked && (
        <PremiumBlurOverlay onPaymentSuccess={() => onPremiumUnlocked?.()} />
      )}
    </div>
  );
});
