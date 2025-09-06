import { useEffect, useState } from "react";
import { useNavigate } from "react-router-dom";
import { supabase } from "@/integrations/supabase/client";
import { ConversationItem } from "./ConversationItem";
import { EmptyConversations } from "./EmptyConversations";
import { GroupCreationDialog } from "./GroupCreationDialog";
import { Loader2, Search, Settings, Plus, Users, MessageCircle } from "lucide-react";
import { Input } from "@/components/ui/input";
import { Button } from "@/components/ui/button";
import { BottomNav } from "../BottomNav";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";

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

interface GroupConversation {
  id: string;
  name: string;
  image_url: string | null;
  last_message: string;
  last_message_time: string;
  unread_count: number;
  member_count: number;
  is_admin: boolean;
}

export function ChatListMain() {
  const [directConversations, setDirectConversations] = useState<DirectMessage[]>([]);
  const [groupConversations, setGroupConversations] = useState<GroupConversation[]>([]);
  const [loading, setLoading] = useState(true);
  const [searchQuery, setSearchQuery] = useState("");
  const [showGroupCreation, setShowGroupCreation] = useState(false);
  const [activeTab, setActiveTab] = useState("all");
  const navigate = useNavigate();

  useEffect(() => {
    fetchConversations();
    subscribeToMessages();
  }, []);

  const fetchConversations = async () => {
    try {
      const { data: { user } } = await supabase.auth.getUser();
      if (!user) return;

      // Fetch direct messages
      await fetchDirectMessages(user.id);
      
      // Fetch group conversations
      await fetchGroupConversations(user.id);
    } catch (error) {
      console.error('Error fetching conversations:', error);
    } finally {
      setLoading(false);
    }
  };

  const fetchDirectMessages = async (userId: string) => {
    const { data: messages, error: messagesError } = await supabase
      .from('direct_messages')
      .select('*')
      .or(`sender_id.eq.${userId},receiver_id.eq.${userId}`)
      .order('created_at', { ascending: false });

    if (messagesError) throw messagesError;

    // Get unique user IDs from messages
    const userIds = new Set<string>();
    messages?.forEach(message => {
      if (message.sender_id !== userId) userIds.add(message.sender_id);
      if (message.receiver_id !== userId) userIds.add(message.receiver_id);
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
    const conversationMap = new Map();
    messages?.forEach(message => {
      const otherUserId = message.sender_id === userId ? message.receiver_id : message.sender_id;
      const conversationId = [message.sender_id, message.receiver_id].sort().join('-');
      
      if (!conversationMap.has(conversationId) || 
          new Date(message.created_at) > new Date(conversationMap.get(conversationId).created_at)) {
        conversationMap.set(conversationId, {
          ...message,
          profile_data: profileMap.get(otherUserId),
          last_message: message.content,
          last_message_time: message.created_at,
          unread_count: !message.read_at && message.receiver_id === userId ? 1 : 0
        });
      }
    });

    setDirectConversations(Array.from(conversationMap.values()));
  };

  const fetchGroupConversations = async (userId: string) => {
    // Get groups where user is a member
    const { data: memberGroups, error: memberError } = await supabase
      .from('group_members')
      .select(`
        group_id,
        role,
        user_groups!inner(
          id,
          name,
          image_url,
          member_count,
          creator_id
        )
      `)
      .eq('user_id', userId);

    if (memberError) throw memberError;

    // Get last messages for each group
    const groupIds = memberGroups?.map(g => g.group_id) || [];
    
    if (groupIds.length === 0) {
      setGroupConversations([]);
      return;
    }

    const { data: lastMessages, error: messagesError } = await supabase
      .from('group_messages')
      .select('group_id, content, created_at')
      .in('group_id', groupIds)
      .order('created_at', { ascending: false });

    if (messagesError) throw messagesError;

    // Process group conversations
    const groupConversations = memberGroups?.map(memberGroup => {
      const group = memberGroup.user_groups;
      const lastMessage = lastMessages?.find(msg => msg.group_id === group.id);
      
      return {
        id: group.id,
        name: group.name,
        image_url: group.image_url,
        last_message: lastMessage?.content || 'Nenhuma mensagem ainda',
        last_message_time: lastMessage?.created_at || new Date().toISOString(),
        unread_count: 0, // TODO: Implement unread count for groups
        member_count: group.member_count,
        is_admin: memberGroup.role === 'admin' || group.creator_id === userId
      };
    }) || [];

    setGroupConversations(groupConversations);
  };

  const subscribeToMessages = () => {
    const directMessagesChannel = supabase
      .channel('direct_messages_channel')
      .on('postgres_changes', {
        event: '*',
        schema: 'public',
        table: 'direct_messages'
      }, () => {
        fetchConversations();
      })
      .subscribe();

    const groupMessagesChannel = supabase
      .channel('group_messages_channel')
      .on('postgres_changes', {
        event: '*',
        schema: 'public',
        table: 'group_messages'
      }, () => {
        fetchConversations();
      })
      .subscribe();

    return () => {
      supabase.removeChannel(directMessagesChannel);
      supabase.removeChannel(groupMessagesChannel);
    };
  };

  const handleSelectDirectConversation = (userId: string) => {
    console.log('Direct chat functionality has been removed');
  };

  const handleSelectGroupConversation = (groupId: string) => {
    console.log('Group chat functionality has been removed');
  };

  const filteredDirectConversations = directConversations.filter(conversation => 
    conversation.profile_data?.full_name?.toLowerCase().includes(searchQuery.toLowerCase())
  );

  const filteredGroupConversations = groupConversations.filter(conversation => 
    conversation.name.toLowerCase().includes(searchQuery.toLowerCase())
  );

  const allConversations = [
    ...filteredDirectConversations.map(conv => ({ ...conv, type: 'direct' as const })),
    ...filteredGroupConversations.map(conv => ({ ...conv, type: 'group' as const }))
  ].sort((a, b) => new Date(b.last_message_time).getTime() - new Date(a.last_message_time).getTime());

  if (loading) {
    return (
      <div className="flex h-screen items-center justify-center bg-whatsapp-black">
        <Loader2 className="h-8 w-8 animate-spin text-whatsapp-green" />
      </div>
    );
  }

  return (
    <div className="flex h-screen bg-[#0B141B]">
      <div className="flex w-full flex-col">
        {/* Header */}
        <div className="fixed top-0 left-0 right-0 z-40 bg-[#2A3942] border-b border-[#374151]">
          <div className="p-4">
            <div className="flex items-center justify-between mb-4">
              <h1 className="text-xl font-semibold text-[#E9EDEF]">WhatsApp</h1>
              <div className="flex gap-2">
                <Button 
                  variant="ghost" 
                  size="icon" 
                  className="text-[#8696A0] hover:bg-[#374151]"
                  onClick={() => setShowGroupCreation(true)}
                >
                  <Plus className="h-5 w-5" />
                </Button>
                <Button variant="ghost" size="icon" className="text-[#8696A0] hover:bg-[#374151]">
                  <Settings className="h-5 w-5" />
                </Button>
              </div>
            </div>
            
            {/* Search Bar */}
            <div className="relative mb-4">
              <Search className="absolute left-3 top-2.5 h-5 w-5 text-[#8696A0]" />
              <Input
                placeholder="Pesquisar conversas"
                value={searchQuery}
                onChange={(e) => setSearchQuery(e.target.value)}
                className="pl-10 bg-[#1F2C34] border-[#374151] text-[#E9EDEF] placeholder:text-[#8696A0] rounded-lg"
              />
            </div>

            {/* Tabs */}
            <Tabs value={activeTab} onValueChange={setActiveTab}>
              <TabsList className="grid w-full grid-cols-3 bg-[#1F2C34] border-[#374151]">
                <TabsTrigger 
                  value="all" 
                  className="text-[#8696A0] data-[state=active]:bg-[#25D366] data-[state=active]:text-[#111B21]"
                >
                  Todas
                </TabsTrigger>
                <TabsTrigger 
                  value="direct" 
                  className="text-[#8696A0] data-[state=active]:bg-[#25D366] data-[state=active]:text-[#111B21]"
                >
                  <MessageCircle className="h-4 w-4 mr-1" />
                  Diretas
                </TabsTrigger>
                <TabsTrigger 
                  value="groups" 
                  className="text-[#8696A0] data-[state=active]:bg-[#25D366] data-[state=active]:text-[#111B21]"
                >
                  <Users className="h-4 w-4 mr-1" />
                  Grupos
                </TabsTrigger>
              </TabsList>
            </Tabs>
          </div>
        </div>

        {/* Conversations List */}
        <div className="flex-1 overflow-y-auto pt-40 pb-20">
          <Tabs value={activeTab} className="w-full">
            <TabsContent value="all" className="mt-0">
              {allConversations.length === 0 ? (
                <EmptyConversations />
              ) : (
                <div className="space-y-px">
                  {allConversations.map((conversation) => (
                    <div key={`${conversation.type}-${conversation.id}`}>
                      {conversation.type === 'direct' ? (
                        <ConversationItem
                          conversation={conversation as DirectMessage}
                          currentUserId={conversation.sender_id}
                          onSelect={handleSelectDirectConversation}
                        />
                      ) : (
                        <GroupConversationItem
                          conversation={conversation as GroupConversation}
                          onSelect={handleSelectGroupConversation}
                        />
                      )}
                    </div>
                  ))}
                </div>
              )}
            </TabsContent>

            <TabsContent value="direct" className="mt-0">
              {filteredDirectConversations.length === 0 ? (
                <EmptyConversations />
              ) : (
                <div className="space-y-px">
                  {filteredDirectConversations.map((conversation) => (
                    <ConversationItem
                      key={conversation.id}
                      conversation={conversation}
                      currentUserId={conversation.sender_id}
                      onSelect={handleSelectDirectConversation}
                    />
                  ))}
                </div>
              )}
            </TabsContent>

            <TabsContent value="groups" className="mt-0">
              {filteredGroupConversations.length === 0 ? (
                <div className="text-center py-8 text-gray-400">
                  <Users className="h-12 w-12 mx-auto mb-2 opacity-50" />
                  <p>Nenhum grupo encontrado</p>
                  <Button
                    variant="outline"
                    className="mt-4"
                    onClick={() => setShowGroupCreation(true)}
                  >
                    <Plus className="h-4 w-4 mr-2" />
                    Criar Grupo
                  </Button>
                </div>
              ) : (
                <div className="space-y-px">
                  {filteredGroupConversations.map((conversation) => (
                    <GroupConversationItem
                      key={conversation.id}
                      conversation={conversation}
                      onSelect={handleSelectGroupConversation}
                    />
                  ))}
                </div>
              )}
            </TabsContent>
          </Tabs>
        </div>

        {/* Bottom Navigation */}
        <BottomNav />
      </div>

      {/* Group Creation Dialog */}
      <GroupCreationDialog
        open={showGroupCreation}
        onOpenChange={setShowGroupCreation}
        onGroupCreated={() => {
          setShowGroupCreation(false);
          fetchConversations();
        }}
      />
    </div>
  );
}

// Group Conversation Item Component
interface GroupConversationItemProps {
  conversation: GroupConversation;
  onSelect: (groupId: string) => void;
}

function GroupConversationItem({ conversation, onSelect }: GroupConversationItemProps) {
  const formatTime = (timestamp: string) => {
    const date = new Date(timestamp);
    const now = new Date();
    const diffInHours = (now.getTime() - date.getTime()) / (1000 * 60 * 60);

    if (diffInHours < 24) {
      return date.toLocaleTimeString('pt-BR', { 
        hour: '2-digit', 
        minute: '2-digit' 
      });
    } else {
      return date.toLocaleDateString('pt-BR');
    }
  };

  return (
    <div
      className="flex items-center p-4 hover:bg-whatsapp-dark-gray cursor-pointer transition-colors border-b border-whatsapp-dark-gray/20"
      onClick={() => onSelect(conversation.id)}
    >
      {/* Group Avatar */}
      <div className="relative">
        <div className="w-12 h-12 rounded-full bg-whatsapp-green/20 flex items-center justify-center">
          {conversation.image_url ? (
            <img
              src={conversation.image_url}
              alt={conversation.name}
              className="w-12 h-12 rounded-full object-cover"
            />
          ) : (
            <Users className="h-6 w-6 text-whatsapp-green" />
          )}
        </div>
      </div>

      {/* Conversation Info */}
      <div className="ml-3 flex-1">
        <div className="flex items-center justify-between">
          <h3 className="font-medium text-whatsapp-white">
            {conversation.name}
          </h3>
          <span className="text-xs text-whatsapp-light-gray">
            {formatTime(conversation.last_message_time)}
          </span>
        </div>
        <div className="flex items-center justify-between mt-1">
          <p className="text-sm text-whatsapp-light-gray truncate max-w-48">
            {conversation.last_message}
          </p>
          <div className="flex items-center gap-2">
            <span className="text-xs text-whatsapp-light-gray">
              {conversation.member_count} membros
            </span>
            {conversation.unread_count > 0 && (
              <div className="bg-whatsapp-green text-white text-xs rounded-full w-5 h-5 flex items-center justify-center">
                {conversation.unread_count}
              </div>
            )}
          </div>
        </div>
      </div>
    </div>
  );
}