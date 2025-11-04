import { useMemo, useCallback } from "react";
import { useParams } from "react-router-dom";
import { useInfiniteQuery, useQueryClient } from "@tanstack/react-query";
import { MessageType, Message } from "../../components/chat/types";
import { fetchMessages, sendMessage } from "@/services/chat/ChatService";
import { CACHE_CONFIG } from "@/lib/constants";

export function useMessages() {
  const { id: roomId } = useParams<{ id: string }>();
  const queryClient = useQueryClient();
  const MESSAGES_PER_PAGE = 50;

  // Memoize the room ID to prevent unnecessary re-renders
  const memoizedRoomId = useMemo(() => roomId, [roomId]);

  // Use infinite query para paginação de mensagens
  const {
    data,
    fetchNextPage,
    hasNextPage,
    isFetchingNextPage,
    isLoading,
    error
  } = useInfiniteQuery({
    queryKey: ['messages', memoizedRoomId],
    queryFn: async ({ pageParam = 0 }) => {
      if (!memoizedRoomId) return [];
      return await fetchMessages(memoizedRoomId, MESSAGES_PER_PAGE, pageParam);
    },
    getNextPageParam: (lastPage, allPages) => {
      if (!lastPage || lastPage.length < MESSAGES_PER_PAGE) return undefined;
      return allPages.length * MESSAGES_PER_PAGE;
    },
    initialPageParam: 0,
    enabled: !!memoizedRoomId,
    staleTime: CACHE_CONFIG.MESSAGES_STALE_TIME,
    gcTime: CACHE_CONFIG.MESSAGES_GC_TIME,
  });

  // Achatar todas as páginas em um único array (ordem correta: mais antigas primeiro)
  const messages = useMemo(() => {
    if (!data?.pages) return [];
    return data.pages.flatMap(page => page).reverse();
  }, [data]);

  // Função para enviar mensagem
  const addMessage = useCallback(async (
    content: string,
    type: MessageType = "text",
    file_url?: string,
    replyToMessageId?: string,
    isTemporary?: boolean
  ) => {
    if (!memoizedRoomId) return;
    
    try {
      const newMessage = await sendMessage({
        content,
        type,
        room_id: memoizedRoomId,
        file_url: file_url,
        reply_to: replyToMessageId,
        is_temporary: isTemporary
      });
      
      // Invalidar cache para refazer query
      queryClient.invalidateQueries({ queryKey: ['messages', memoizedRoomId] });
      
      return newMessage;
    } catch (err) {
      console.error("Error sending message:", err);
      throw err;
    }
  }, [memoizedRoomId, queryClient]);

  return {
    messages,
    addMessage,
    isLoading,
    error: error as Error | null,
    // Funções de paginação
    loadMore: fetchNextPage,
    hasMore: hasNextPage,
    isLoadingMore: isFetchingNextPage
  };
}
