
import { useEffect, useState, useCallback, useMemo, memo } from "react";
import { useNavigate } from "react-router-dom";
import { supabase } from "@/integrations/supabase/client";
import { ConversationItem } from "./ConversationItem";
import { EmptyConversations } from "./EmptyConversations";
import { Loader2, Search, Settings, UserPlus, MessageSquare, Users, Image as ImageIcon, Bell, Archive } from "lucide-react";
import { Input } from "@/components/ui/input";
import { Button } from "@/components/ui/button";
import { BottomNav } from "../BottomNav";
import { debounce } from "@/utils/performanceHelpers";
import { Tabs, TabsList, TabsTrigger, TabsContent } from "@/components/ui/tabs";
import { GroupsList } from "./GroupsList";
import { FriendRequestsList } from "./FriendRequestsList";
import { useFriendRequests } from "@/hooks/useFriendRequests";
import { Badge } from "@/components/ui/badge";
import { useArchivedConversations } from "@/hooks/useArchivedConversations";
import { useGalleryRequestCount } from "@/hooks/useGalleryRequestCount";
import { MyBackgroundEntry } from "./MyBackgroundEntry";


interface ProfileData {
  id: string;
  user_id: string;
  full_name: string | null;
  avatar_url: string | null;
  is_online: boolean;
}

interface DirectMessage {
  id: string;
  sender_id: string;
  receiver_id: string;
  content: string;
  file_url: string;
  type: string;
  created_at: string;
  read_at: string;
  profile_data: ProfileData;
  group_name: string;
  group_image_url: string;
  is_group: boolean;
  last_message: string;
  last_message_time: string;
  unread_count: number;
}

export const DirectMessagesList = memo(function DirectMessagesList() {
  const [conversations, setConversations] = useState<DirectMessage[]>([]);
  const [loading, setLoading] = useState(true);
  const [searchQuery, setSearchQuery] = useState("");
  const [activeTab, setActiveTab] = useState("conversas");
  const [showArchived, setShowArchived] = useState(false);
  const navigate = useNavigate();
  const { pendingRequests } = useFriendRequests();
  const { archived, archive, unarchive, isArchived } = useArchivedConversations();
  const { data: galleryRequestCount = 0 } = useGalleryRequestCount();

  const debouncedSetSearch = useMemo(
    () => debounce((query: string) => setSearchQuery(query), 300),
    []
  );

  const fetchConversations = useCallback(async () => {
    try {
      const { data: { user } } = await supabase.auth.getUser();
      if (!user) return;

      const { data: messages, error: messagesError } = await supabase
        .from('direct_messages')
        .select('*')
        .or(`sender_id.eq.${user.id},receiver_id.eq.${user.id}`)
        .order('created_at', { ascending: false });

      if (messagesError) throw messagesError;

      const userIds = new Set<string>();
      messages?.forEach(message => {
        if (message.sender_id !== user.id) userIds.add(message.sender_id);
        if (message.receiver_id !== user.id) userIds.add(message.receiver_id);
      });

      const { data: profiles, error: profilesError } = await supabase
        .from('profiles')
        .select('*')
        .in('user_id', Array.from(userIds));

      if (profilesError) throw profilesError;

      const profileMap = new Map(profiles?.map(profile => [profile.user_id, profile]));
      const conversationMap = new Map<string, any>();
      const unreadCountMap = new Map<string, number>();

      messages?.forEach(message => {
        const conversationId = [message.sender_id, message.receiver_id].sort().join('-');
        if (!message.read_at && message.receiver_id === user.id) {
          unreadCountMap.set(conversationId, (unreadCountMap.get(conversationId) || 0) + 1);
        }
      });

      messages?.forEach(message => {
        const otherUserId = message.sender_id === user.id ? message.receiver_id : message.sender_id;
        const conversationId = [message.sender_id, message.receiver_id].sort().join('-');
        if (!conversationMap.has(conversationId) ||
            new Date(message.created_at) > new Date(conversationMap.get(conversationId).created_at)) {
          conversationMap.set(conversationId, {
            ...message,
            profile_data: profileMap.get(otherUserId),
            last_message: message.content,
            last_message_time: message.created_at,
            unread_count: unreadCountMap.get(conversationId) || 0
          });
        }
      });

      setConversations(Array.from(conversationMap.values()));
    } catch (error) {
      console.error('Error fetching conversations:', error);
    } finally {
      setLoading(false);
    }
  }, []);

  const subscribeToMessages = useCallback(() => {
    const channel = supabase
      .channel('direct_messages_channel')
      .on('postgres_changes', {
        event: '*',
        schema: 'public',
        table: 'direct_messages'
      }, () => {
        fetchConversations();
      })
      .subscribe();

    return () => {
      supabase.removeChannel(channel);
    };
  }, [fetchConversations]);

  useEffect(() => {
    fetchConversations();
    const cleanup = subscribeToMessages();
    return cleanup;
  }, [fetchConversations, subscribeToMessages]);

  const handleSelectConversation = useCallback((userId: string) => {
    navigate(`/chat/direct/${userId}`);
  }, [navigate]);

  // Get current user id once for archive logic
  const [currentUserId, setCurrentUserId] = useState<string | undefined>();
  useEffect(() => {
    supabase.auth.getUser().then(({ data: { user } }) => setCurrentUserId(user?.id));
  }, []);

  const getOtherUserId = (c: DirectMessage) =>
    c.sender_id === currentUserId ? c.receiver_id : c.sender_id;

  const filteredConversations = useMemo(() =>
    conversations.filter(conversation =>
      conversation.profile_data?.full_name?.toLowerCase().includes(searchQuery.toLowerCase())
    ),
    [conversations, searchQuery]
  );

  const activeConversations = useMemo(
    () => filteredConversations.filter((c) => !isArchived(getOtherUserId(c))),
    [filteredConversations, archived, currentUserId]
  );
  const archivedConversations = useMemo(
    () => filteredConversations.filter((c) => isArchived(getOtherUserId(c))),
    [filteredConversations, archived, currentUserId]
  );

  const handleToggleArchive = (otherUserId: string) => {
    if (isArchived(otherUserId)) {
      unarchive(otherUserId);
    } else {
      archive(otherUserId);
    }
  };

  if (loading) {
    return (
      <div className="flex h-screen items-center justify-center bg-[#1A1F2C]">
        <Loader2 className="h-8 w-8 animate-spin text-primary" />
      </div>
    );
  }

  return (
    <div className="flex h-screen bg-[#1A1F2C]">
      <div className="flex w-full flex-col">
        {/* Header */}
        <div className="fixed top-0 left-0 right-0 z-40 border-b border-white/10 bg-[#1A1F2C] p-4">
          <div className="flex items-center justify-between mb-4">
            <Tabs value={activeTab} onValueChange={setActiveTab} className="flex-1">
              <TabsList className="grid w-full grid-cols-5 bg-[#262B38] gap-0">
                <TabsTrigger value="conversas" className="text-white data-[state=active]:bg-primary px-1">
                  <MessageSquare className="h-4 w-4" />
                </TabsTrigger>
                <TabsTrigger value="grupos" className="text-white data-[state=active]:bg-primary px-1">
                  <Users className="h-4 w-4" />
                </TabsTrigger>
                <TabsTrigger value="midia" className="text-white data-[state=active]:bg-primary px-1">
                  <ImageIcon className="h-4 w-4" />
                </TabsTrigger>
                <TabsTrigger value="pedidos" className="text-white data-[state=active]:bg-primary px-1 relative">
                  <Bell className="h-4 w-4" />
                  {galleryRequestCount > 0 && activeTab !== "pedidos" && (
                    <Badge className="absolute -top-1 -right-1 h-4 min-w-[16px] px-1 bg-red-500 text-white text-[9px] rounded-full border-0">
                      {galleryRequestCount}
                    </Badge>
                  )}
                </TabsTrigger>
                <TabsTrigger value="solicitacoes" className="text-white data-[state=active]:bg-primary px-1 relative">
                  <UserPlus className="h-4 w-4" />
                  {pendingRequests.length > 0 && activeTab !== "solicitacoes" && (
                    <Badge className="absolute -top-1 -right-1 h-4 min-w-[16px] px-1 bg-red-500 text-white text-[9px] rounded-full animate-pulse-red border-0">
                      {pendingRequests.length}
                    </Badge>
                  )}
                </TabsTrigger>
              </TabsList>
            </Tabs>
            <Button variant="ghost" size="icon" className="text-white hover:bg-white/10 ml-2">
              <Settings className="h-5 w-5" />
            </Button>
          </div>

          {/* Search Bar */}
          <div className="relative">
            <Search className="absolute left-3 top-2.5 h-5 w-5 text-gray-400" />
            <Input
              placeholder="Pesquisar"
              onChange={(e) => debouncedSetSearch(e.target.value)}
              className="pl-10 bg-[#262B38] border-transparent text-white placeholder:text-gray-400 focus:border-primary"
            />
          </div>
        </div>

        {/* Content */}
        <div className="flex-1 overflow-y-auto pt-32 pb-20">
          <Tabs value={activeTab} className="w-full">
            <TabsContent value="conversas" className="mt-0">
              <MyBackgroundEntry />
              {activeConversations.length === 0 && archivedConversations.length === 0 ? (
                <EmptyConversations />
              ) : (

                <>
                  {archivedConversations.length > 0 && (
                    <div>
                      <button
                        type="button"
                        onClick={() => setShowArchived((v) => !v)}
                        className="w-full flex items-center gap-3 px-4 py-3 text-sm text-gray-300 hover:bg-white/5 border-b border-white/10"
                      >
                        <Archive className="h-5 w-5 text-primary" />
                        <span className="flex-1 text-left font-medium">Arquivadas</span>
                        <span className="text-xs text-gray-400">{archivedConversations.length}</span>
                      </button>
                      {showArchived && (
                        <div className="space-y-px opacity-90 border-b border-white/10">
                          {archivedConversations.map((conversation) => (
                            <ConversationItem
                              key={conversation.id}
                              conversation={conversation}
                              currentUserId={currentUserId}
                              onSelect={handleSelectConversation}
                              isArchived={true}
                              onToggleArchive={handleToggleArchive}
                            />
                          ))}
                        </div>
                      )}
                    </div>
                  )}
                  <div className="space-y-px">
                    {activeConversations.map((conversation) => (
                      <ConversationItem
                        key={conversation.id}
                        conversation={conversation}
                        currentUserId={currentUserId}
                        onSelect={handleSelectConversation}
                        isArchived={false}
                        onToggleArchive={handleToggleArchive}
                      />
                    ))}
                  </div>
                </>
              )}
            </TabsContent>

            <TabsContent value="grupos" className="mt-0">
              <GroupsList />
            </TabsContent>

            <TabsContent value="midia" className="mt-0">
              <div className="flex flex-col items-center justify-center py-16 px-6 text-center">
                <ImageIcon className="h-12 w-12 text-primary mb-4" />
                <h3 className="text-white font-semibold mb-2">Galeria privada</h3>
                <p className="text-gray-400 text-sm mb-6">Gerencie suas fotos e vídeos privados</p>
                <Button onClick={() => navigate('/galeria-privada')} className="bg-primary text-white">
                  Abrir minha galeria
                </Button>
              </div>
            </TabsContent>

            <TabsContent value="pedidos" className="mt-0">
              <div className="flex flex-col items-center justify-center py-16 px-6 text-center">
                <Bell className="h-12 w-12 text-primary mb-4" />
                <h3 className="text-white font-semibold mb-2">
                  Pedidos de galeria privada
                </h3>
                <p className="text-gray-400 text-sm mb-6">
                  {galleryRequestCount > 0
                    ? `${galleryRequestCount} pedido(s) pendente(s)`
                    : "Nenhum pedido pendente"}
                </p>
                <Button onClick={() => navigate('/galeria-privada')} className="bg-primary text-white">
                  Ver pedidos
                </Button>
              </div>
            </TabsContent>

            <TabsContent value="solicitacoes" className="mt-0">
              <FriendRequestsList />
            </TabsContent>
          </Tabs>
        </div>

        <BottomNav />
      </div>
    </div>
  );
});
