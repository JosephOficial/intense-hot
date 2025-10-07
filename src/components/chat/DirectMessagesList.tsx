
import { useEffect, useState, useCallback, useMemo, memo } from "react";
import { useNavigate } from "react-router-dom";
import { supabase } from "@/integrations/supabase/client";
import { ConversationItem } from "./ConversationItem";
import { EmptyConversations } from "./EmptyConversations";
import { Loader2, Search, Settings, UserPlus, MessageSquare, Users } from "lucide-react";
import { Input } from "@/components/ui/input";
import { Button } from "@/components/ui/button";
import { BottomNav } from "../BottomNav";
import { debounce } from "@/utils/performanceHelpers";
import { Tabs, TabsList, TabsTrigger, TabsContent } from "@/components/ui/tabs";
import { GroupsList } from "./GroupsList";
import { FriendRequestsList } from "./FriendRequestsList";
import { useFriendRequests } from "@/hooks/useFriendRequests";
import { Badge } from "@/components/ui/badge";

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
  const navigate = useNavigate();
  const { pendingRequests } = useFriendRequests();

  // Memoize debounced search to prevent excessive filtering
  const debouncedSetSearch = useMemo(
    () => debounce((query: string) => setSearchQuery(query), 300),
    []
  );

  // Memoize fetchConversations to prevent recreation
  const fetchConversations = useCallback(async () => {
    try {
      const { data: { user } } = await supabase.auth.getUser();
      if (!user) return;

      // First, get all direct messages
      const { data: messages, error: messagesError } = await supabase
        .from('direct_messages')
        .select('*')
        .or(`sender_id.eq.${user.id},receiver_id.eq.${user.id}`)
        .order('created_at', { ascending: false });

      if (messagesError) throw messagesError;

      // Get unique user IDs from messages
      const userIds = new Set<string>();
      messages?.forEach(message => {
        if (message.sender_id !== user.id) userIds.add(message.sender_id);
        if (message.receiver_id !== user.id) userIds.add(message.receiver_id);
      });

      // Fetch profiles for all users
      const { data: profiles, error: profilesError } = await supabase
        .from('profiles')
        .select('*')
        .in('user_id', Array.from(userIds));

      if (profilesError) throw profilesError;

      // Create a map of user_id to profile data
      const profileMap = new Map(profiles?.map(profile => [profile.user_id, profile]));

      // Process messages into conversations
      const conversationMap = new Map<string, any>();
      const unreadCountMap = new Map<string, number>();

      // Count unread messages per conversation
      messages?.forEach(message => {
        const conversationId = [message.sender_id, message.receiver_id].sort().join('-');
        
        // Count unread messages for this user
        if (!message.read_at && message.receiver_id === user.id) {
          unreadCountMap.set(conversationId, (unreadCountMap.get(conversationId) || 0) + 1);
        }
      });

      // Build conversation list with last message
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

  // Memoize subscription setup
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

  // Setup subscriptions and initial fetch
  useEffect(() => {
    fetchConversations();
    const cleanup = subscribeToMessages();
    return cleanup;
  }, [fetchConversations, subscribeToMessages]);

  // Memoize conversation selection handler
  const handleSelectConversation = useCallback((userId: string) => {
    navigate(`/chat/direct/${userId}`);
  }, [navigate]);

  // Memoize filtered conversations to prevent unnecessary filtering
  const filteredConversations = useMemo(() => 
    conversations.filter(conversation => 
      conversation.profile_data?.full_name?.toLowerCase().includes(searchQuery.toLowerCase())
    ),
    [conversations, searchQuery]
  );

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
              <TabsList className="grid w-full grid-cols-3 bg-[#262B38]">
                <TabsTrigger value="conversas" className="text-white data-[state=active]:bg-primary">
                  <MessageSquare className="h-4 w-4 mr-1" />
                  Conversas
                </TabsTrigger>
                <TabsTrigger value="solicitacoes" className="text-white data-[state=active]:bg-primary">
                  <UserPlus className="h-4 w-4 mr-1" />
                  Solicitações
                  {pendingRequests.length > 0 && activeTab !== "solicitacoes" && (
                    <Badge 
                      className="ml-1 h-5 min-w-[20px] px-1.5 bg-red-500 text-white text-xs rounded-full animate-pulse-red border-0"
                    >
                      {pendingRequests.length}
                    </Badge>
                  )}
                </TabsTrigger>
                <TabsTrigger value="grupos" className="text-white data-[state=active]:bg-primary">
                  <Users className="h-4 w-4 mr-1" />
                  Grupos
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
              {filteredConversations.length === 0 && !loading ? (
                <EmptyConversations />
              ) : (
                <div className="space-y-px">
                  {filteredConversations.map((conversation) => (
                    <ConversationItem
                      key={conversation.id}
                      conversation={conversation}
                      currentUserId={conversation.sender_id}
                      onSelect={handleSelectConversation}
                    />
                  ))}
                </div>
              )}
            </TabsContent>

            <TabsContent value="solicitacoes" className="mt-0">
              <FriendRequestsList />
            </TabsContent>

            <TabsContent value="grupos" className="mt-0">
              <GroupsList />
            </TabsContent>
          </Tabs>
        </div>

        {/* Bottom Navigation */}
        <BottomNav />
      </div>
    </div>
  );
});
