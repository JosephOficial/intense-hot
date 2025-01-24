import { useEffect, useState } from "react";
import { useNavigate } from "react-router-dom";
import { supabase } from "@/integrations/supabase/client";
import { ConversationItem } from "./ConversationItem";
import { EmptyConversations } from "./EmptyConversations";
import { Loader2, Search, MoreVertical, Archive } from "lucide-react";
import { Input } from "@/components/ui/input";
import { Button } from "@/components/ui/button";
import { Json } from "@/integrations/supabase/types";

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

export function DirectMessagesList() {
  const [conversations, setConversations] = useState<DirectMessage[]>([]);
  const [loading, setLoading] = useState(true);
  const [searchQuery, setSearchQuery] = useState("");
  const navigate = useNavigate();

  useEffect(() => {
    fetchConversations();
    subscribeToMessages();
  }, []);

  const fetchConversations = async () => {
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
      const conversationMap = new Map();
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
            unread_count: !message.read_at && message.receiver_id === user.id ? 1 : 0
          });
        }
      });

      setConversations(Array.from(conversationMap.values()));
    } catch (error) {
      console.error('Error fetching conversations:', error);
    } finally {
      setLoading(false);
    }
  };

  const subscribeToMessages = () => {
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
  };

  const handleSelectConversation = (userId: string) => {
    // Remove any trailing colons and ensure proper URL format
    const formattedPath = `/chat/direct/${userId}`.replace(/[:]+/g, '');
    navigate(formattedPath);
  };

  const filteredConversations = conversations.filter(conversation => 
    conversation.profile_data?.full_name?.toLowerCase().includes(searchQuery.toLowerCase())
  );

  if (loading) {
    return (
      <div className="flex h-screen items-center justify-center bg-dark">
        <Loader2 className="h-8 w-8 animate-spin text-primary" />
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-dark pt-16 pb-20">
      {/* Header */}
      <div className="fixed top-0 left-0 right-0 z-40 bg-dark border-b border-gray-800 p-4">
        <div className="flex items-center justify-between">
          <h1 className="text-xl font-semibold text-white">Conversas</h1>
          <div className="flex items-center space-x-2">
            <Button variant="ghost" size="icon">
              <Archive className="h-5 w-5 text-gray-400" />
            </Button>
            <Button variant="ghost" size="icon">
              <MoreVertical className="h-5 w-5 text-gray-400" />
            </Button>
          </div>
        </div>
        
        {/* Search Bar */}
        <div className="mt-4 relative">
          <Search className="absolute left-3 top-2.5 h-5 w-5 text-gray-400" />
          <Input
            placeholder="Pesquisar"
            value={searchQuery}
            onChange={(e) => setSearchQuery(e.target.value)}
            className="pl-10 bg-gray-900/50 border-gray-800 text-white placeholder:text-gray-400"
          />
        </div>
      </div>

      {/* Conversations List */}
      <div className="space-y-2 mt-28">
        {filteredConversations.length === 0 && !loading ? (
          <EmptyConversations />
        ) : (
          filteredConversations.map((conversation) => (
            <ConversationItem
              key={conversation.id}
              conversation={conversation}
              currentUserId={conversation.sender_id}
              onSelect={handleSelectConversation}
            />
          ))
        )}
      </div>
    </div>
  );
}
