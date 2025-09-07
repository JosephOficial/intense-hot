
import { useEffect, useState } from "react";
import { useNavigate } from "react-router-dom";
import { supabase } from "@/integrations/supabase/client";
import { ConversationItem } from "./ConversationItem";
import { EmptyConversations } from "./EmptyConversations";
import { Loader2, Search, Settings } from "lucide-react";
import { Input } from "@/components/ui/input";
import { Button } from "@/components/ui/button";
import { BottomNav } from "../BottomNav";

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

      // Process messages into conversations with proper unread count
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
            unread_count: 0 // Will be calculated separately
          });
        }
      });

      // Calculate unread count for each conversation
      const conversationsArray = Array.from(conversationMap.values());
      for (const conversation of conversationsArray) {
        const otherUserId = conversation.sender_id === user.id ? conversation.receiver_id : conversation.sender_id;
        
        // Count unread messages from the other user
        const unreadMessages = messages?.filter(msg => 
          msg.sender_id === otherUserId && 
          msg.receiver_id === user.id && 
          !msg.read_at
        );
        
        conversation.unread_count = unreadMessages?.length || 0;
      }

      setConversations(conversationsArray);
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

  const handleSelectConversation = async (userId: string) => {
    // Mark messages as read when opening conversation
    try {
      const { data: { user } } = await supabase.auth.getUser();
      if (user) {
        await supabase
          .from('direct_messages')
          .update({ read_at: new Date().toISOString() })
          .eq('sender_id', userId)
          .eq('receiver_id', user.id)
          .is('read_at', null);
        
        // Refresh conversations to update unread count
        fetchConversations();
      }
    } catch (error) {
      console.error('Error marking messages as read:', error);
    }
    
    navigate(`/chat/direct/${userId}`);
  };

  const filteredConversations = conversations.filter(conversation => 
    conversation.profile_data?.full_name?.toLowerCase().includes(searchQuery.toLowerCase())
  );

  if (loading) {
    return (
      <div className="flex h-screen items-center justify-center bg-background">
        <Loader2 className="h-8 w-8 animate-spin text-primary" />
      </div>
    );
  }

  return (
    <div className="flex h-screen bg-background">
      <div className="flex w-full flex-col">
        {/* Modern Header */}
        <div className="fixed top-0 left-0 right-0 z-40 bg-background/95 backdrop-blur-lg border-b border-border/50 shadow-lg">
          <div className="p-4">
            <div className="flex items-center justify-between mb-4">
              <div>
                <h1 className="text-2xl font-bold text-foreground">Conversas</h1>
                <p className="text-sm text-muted-foreground">
                  {filteredConversations.length} conversa{filteredConversations.length !== 1 ? 's' : ''}
                </p>
              </div>
              <Button 
                variant="ghost" 
                size="icon" 
                className="h-10 w-10 rounded-full hover:bg-card/80 transition-all duration-200"
              >
                <Settings className="h-5 w-5" />
              </Button>
            </div>
            
            {/* Enhanced Search Bar */}
            <div className="relative">
              <div className="absolute left-3 top-1/2 -translate-y-1/2">
                <Search className="h-4 w-4 text-muted-foreground" />
              </div>
              <Input
                placeholder="Buscar conversas..."
                value={searchQuery}
                onChange={(e) => setSearchQuery(e.target.value)}
                className={`
                  pl-10 pr-4 py-3 rounded-xl border-0 bg-card/50 
                  text-foreground placeholder:text-muted-foreground
                  focus:bg-card focus:ring-2 focus:ring-primary/20
                  transition-all duration-200
                `}
              />
            </div>
          </div>
        </div>

        {/* Enhanced Conversations List */}
        <div className="flex-1 overflow-y-auto pt-32 pb-20">
          {filteredConversations.length === 0 && !loading ? (
            <EmptyConversations />
          ) : (
            <div className="divide-y divide-border/30">
              {filteredConversations.map((conversation, index) => (
                <div 
                  key={conversation.id}
                  className="animate-in fade-in-0 slide-in-from-top-1"
                  style={{ animationDelay: `${index * 50}ms` }}
                >
                  <ConversationItem
                    conversation={conversation}
                    currentUserId={conversation.sender_id}
                    onSelect={handleSelectConversation}
                  />
                </div>
              ))}
            </div>
          )}
        </div>

        {/* Bottom Navigation */}
        <BottomNav />
      </div>
    </div>
  );
}
