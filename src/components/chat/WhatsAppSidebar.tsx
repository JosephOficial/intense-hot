import { useState, useEffect } from "react";
import { useNavigate } from "react-router-dom";
import { supabase } from "@/integrations/supabase/client";
import { Search, MoreVertical, MessageSquare, Users, Settings } from "lucide-react";
import { Input } from "@/components/ui/input";
import { Button } from "@/components/ui/button";
import { Avatar, AvatarImage, AvatarFallback } from "@/components/ui/avatar";
import { Badge } from "@/components/ui/badge";
import { WhatsAppConversationItem } from "./WhatsAppConversationItem";
import { CreateGroupDialog } from "../groups/CreateGroupDialog";
import { useToast } from "@/components/ui/use-toast";

interface Conversation {
  id: string;
  sender_id: string;
  receiver_id: string;
  content: string;
  file_url: string;
  type: string;
  created_at: string;
  read_at: string;
  profile_data: {
    id: string;
    user_id: string;
    full_name: string;
    avatar_url: string;
    availability_status: string;
  };
  group_name?: string;
  group_image_url?: string;
  is_group: boolean;
  last_message: string;
  last_message_time: string;
  unread_count: number;
}

interface WhatsAppSidebarProps {
  selectedConversation: string | null;
  onSelectConversation: (id: string) => void;
  onNewMessage: (message: any) => void;
}

export function WhatsAppSidebar({ selectedConversation, onSelectConversation, onNewMessage }: WhatsAppSidebarProps) {
  const [conversations, setConversations] = useState<Conversation[]>([]);
  const [searchQuery, setSearchQuery] = useState("");
  const [loading, setLoading] = useState(true);
  const [currentUser, setCurrentUser] = useState<any>(null);
  const navigate = useNavigate();
  const { toast } = useToast();

  useEffect(() => {
    fetchCurrentUser();
    fetchConversations();
    subscribeToMessages();
  }, []);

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

  const fetchConversations = async () => {
    try {
      const { data: { user } } = await supabase.auth.getUser();
      if (!user) return;

      // Buscar mensagens diretas
      const { data: directMessages } = await supabase
        .from('direct_messages')
        .select(`
          *,
          profiles!direct_messages_sender_id_fkey(*)
        `)
        .or(`sender_id.eq.${user.id},receiver_id.eq.${user.id}`)
        .order('created_at', { ascending: false });

      // Buscar mensagens de grupo
      const { data: groupMessages } = await supabase
        .from('group_messages')
        .select(`
          *,
          user_groups!group_messages_group_id_fkey(*),
          profiles!group_messages_user_id_fkey(*)
        `)
        .order('created_at', { ascending: false });

      // Processar conversas diretas
      const directConversations = new Map();
      directMessages?.forEach(message => {
        const otherUserId = message.sender_id === user.id ? message.receiver_id : message.sender_id;
        const conversationId = otherUserId;
        
        if (!directConversations.has(conversationId) || 
            new Date(message.created_at) > new Date(directConversations.get(conversationId).created_at)) {
          
          const otherUserProfile = message.sender_id === user.id 
            ? message.profiles 
            : message.profiles;

          directConversations.set(conversationId, {
            ...message,
            id: conversationId,
            profile_data: otherUserProfile,
            last_message: message.content,
            last_message_time: message.created_at,
            unread_count: !message.read_at && message.receiver_id === user.id ? 1 : 0,
            is_group: false
          });
        }
      });

      // Processar conversas de grupo
      const groupConversations = new Map();
      groupMessages?.forEach(message => {
        const groupId = message.group_id;
        
        if (!groupConversations.has(groupId) || 
            new Date(message.created_at) > new Date(groupConversations.get(groupId).created_at)) {
          
          groupConversations.set(groupId, {
            ...message,
            id: groupId,
            group_name: message.user_groups?.name,
            group_image_url: message.user_groups?.image_url,
            last_message: message.content,
            last_message_time: message.created_at,
            unread_count: 0, // Implementar contagem de não lidas para grupos
            is_group: true,
            profile_data: {
              full_name: message.user_groups?.name,
              avatar_url: message.user_groups?.image_url,
              availability_status: 'online'
            }
          });
        }
      });

      const allConversations = [
        ...Array.from(directConversations.values()),
        ...Array.from(groupConversations.values())
      ].sort((a, b) => new Date(b.last_message_time).getTime() - new Date(a.last_message_time).getTime());

      setConversations(allConversations);
    } catch (error) {
      console.error('Error fetching conversations:', error);
      toast({
        title: "Erro",
        description: "Não foi possível carregar as conversas",
        variant: "destructive",
      });
    } finally {
      setLoading(false);
    }
  };

  const subscribeToMessages = () => {
    const directChannel = supabase
      .channel('direct_messages_realtime')
      .on('postgres_changes', {
        event: '*',
        schema: 'public',
        table: 'direct_messages'
      }, (payload) => {
        console.log('Nova mensagem direta:', payload);
        fetchConversations();
        if (payload.eventType === 'INSERT') {
          onNewMessage(payload.new);
        }
      })
      .subscribe();

    const groupChannel = supabase
      .channel('group_messages_realtime')
      .on('postgres_changes', {
        event: '*',
        schema: 'public',
        table: 'group_messages'
      }, (payload) => {
        console.log('Nova mensagem de grupo:', payload);
        fetchConversations();
        if (payload.eventType === 'INSERT') {
          onNewMessage(payload.new);
        }
      })
      .subscribe();

    return () => {
      supabase.removeChannel(directChannel);
      supabase.removeChannel(groupChannel);
    };
  };

  const filteredConversations = conversations.filter(conversation =>
    conversation.profile_data?.full_name?.toLowerCase().includes(searchQuery.toLowerCase()) ||
    conversation.group_name?.toLowerCase().includes(searchQuery.toLowerCase())
  );

  const totalUnread = conversations.reduce((total, conv) => total + conv.unread_count, 0);

  return (
    <div className="flex flex-col h-full">
      {/* Header */}
      <div className="whatsapp-header p-4">
        <div className="flex items-center justify-between mb-4">
          <div className="flex items-center gap-3">
            <Avatar className="w-10 h-10">
              <AvatarImage src={currentUser?.profile?.avatar_url} />
              <AvatarFallback>{currentUser?.profile?.full_name?.[0] || 'U'}</AvatarFallback>
            </Avatar>
            <h1 className="text-xl font-medium text-foreground">Conversas</h1>
          </div>
          <div className="flex items-center gap-2">
            {totalUnread > 0 && (
              <Badge variant="default" className="bg-green-500 text-white">
                {totalUnread}
              </Badge>
            )}
            <Button 
              variant="ghost" 
              size="icon" 
              className="text-muted-foreground hover:text-foreground"
              onClick={() => {/* TODO: Implementar criação de grupo */}}
            >
              <Users className="h-5 w-5" />
            </Button>
            <Button 
              variant="ghost" 
              size="icon" 
              className="text-muted-foreground hover:text-foreground"
              onClick={() => navigate('/profile')}
            >
              <Settings className="h-5 w-5" />
            </Button>
          </div>
        </div>

        {/* Search */}
        <div className="relative">
          <Search className="absolute left-3 top-2.5 h-5 w-5 text-muted-foreground" />
          <Input
            placeholder="Pesquisar conversas..."
            value={searchQuery}
            onChange={(e) => setSearchQuery(e.target.value)}
            className="pl-10 whatsapp-input"
          />
        </div>
      </div>

      {/* Conversations List */}
      <div className="flex-1 overflow-y-auto">
        {loading ? (
          <div className="flex items-center justify-center h-32">
            <div className="animate-spin w-6 h-6 border-2 border-primary border-t-transparent rounded-full"></div>
          </div>
        ) : filteredConversations.length === 0 ? (
          <div className="flex flex-col items-center justify-center h-32 text-center p-6">
            <MessageSquare className="w-12 h-12 text-muted-foreground mb-2" />
            <p className="text-muted-foreground">
              {searchQuery ? 'Nenhuma conversa encontrada' : 'Nenhuma conversa ainda'}
            </p>
          </div>
        ) : (
          <div>
            {filteredConversations.map((conversation) => (
              <WhatsAppConversationItem
                key={conversation.id}
                conversation={conversation}
                isSelected={selectedConversation === conversation.id}
                onClick={() => onSelectConversation(conversation.id)}
              />
            ))}
          </div>
        )}
      </div>
    </div>
  );
}