import { useState, useEffect } from "react";
import { useNavigate } from "react-router-dom";
import { useUser } from "@supabase/auth-helpers-react";
import { supabase } from "@/integrations/supabase/client";
import { useToast } from "@/components/ui/use-toast";
import { formatDistanceToNow } from "date-fns";
import { ptBR } from "date-fns/locale";
import { Flame } from "lucide-react";
import {
  Sheet,
  SheetContent,
  SheetHeader,
  SheetTitle,
} from "@/components/ui/sheet";

interface DirectMessage {
  id: string;
  sender_id: string;
  receiver_id: string;
  content: string;
  created_at: string;
  profile: {
    username: string | null;
    avatar_url: string | null;
    full_name: string | null;
    is_couple: boolean;
    partner_name: string | null;
    partner_avatar_url: string | null;
  };
  unread_count: number;
}

export function DirectMessagesList({ open, onOpenChange }: { 
  open: boolean;
  onOpenChange: (open: boolean) => void;
}) {
  const [conversations, setConversations] = useState<DirectMessage[]>([]);
  const user = useUser();
  const navigate = useNavigate();
  const { toast } = useToast();

  useEffect(() => {
    if (!user) return;

    const fetchConversations = async () => {
      try {
        // First get all direct messages
        const { data: messages, error: messagesError } = await supabase
          .from('direct_messages')
          .select('*')
          .or(`sender_id.eq.${user.id},receiver_id.eq.${user.id}`)
          .order('created_at', { ascending: false });

        if (messagesError) throw messagesError;

        // Get unique user IDs from messages (excluding current user)
        const uniqueUserIds = [...new Set(
          messages?.flatMap(msg => [msg.sender_id, msg.receiver_id])
            .filter(id => id !== user.id) || []
        )];

        // Fetch profiles for all unique users
        const { data: profiles, error: profilesError } = await supabase
          .from('profiles')
          .select('*')
          .in('id', uniqueUserIds);

        if (profilesError) throw profilesError;

        // Create a map of user IDs to their profiles
        const profileMap = new Map(
          profiles?.map(profile => [profile.id, profile]) || []
        );

        // Group messages by conversation partner and get the latest message
        const conversationsMap = new Map();
        
        messages?.forEach(message => {
          const partnerId = message.sender_id === user.id ? message.receiver_id : message.sender_id;
          const partnerProfile = profileMap.get(partnerId);
          
          if (!conversationsMap.has(partnerId)) {
            conversationsMap.set(partnerId, {
              id: message.id,
              sender_id: message.sender_id,
              receiver_id: message.receiver_id,
              content: message.content,
              created_at: message.created_at,
              profile: {
                username: partnerProfile?.username || 'Unknown User',
                avatar_url: partnerProfile?.avatar_url,
                is_couple: partnerProfile?.is_couple || false
              },
              unread_count: message.receiver_id === user.id && !message.read_at ? 1 : 0
            });
          } else if (message.receiver_id === user.id && !message.read_at) {
            const conv = conversationsMap.get(partnerId);
            conv.unread_count += 1;
          }
        });

        setConversations(Array.from(conversationsMap.values()));
      } catch (error) {
        console.error('Error fetching conversations:', error);
        toast({
          title: "Error",
          description: "Failed to load conversations",
          variant: "destructive",
        });
      }
    };

    fetchConversations();

    // Subscribe to new messages
    const channel = supabase
      .channel('direct_messages_list')
      .on(
        'postgres_changes',
        {
          event: 'INSERT',
          schema: 'public',
          table: 'direct_messages',
          filter: `or(sender_id=eq.${user.id},receiver_id=eq.${user.id})`,
        },
        () => {
          fetchConversations();
        }
      )
      .subscribe();

    return () => {
      supabase.removeChannel(channel);
    };
  }, [user]);

  const handleConversationClick = (partnerId: string) => {
    navigate(`/chat/direct/${partnerId}`);
    onOpenChange(false);
  };

  return (
    <Sheet open={open} onOpenChange={onOpenChange}>
      <SheetContent side="left" className="w-full sm:max-w-md bg-dark border-r border-gray-800">
        <SheetHeader>
          <SheetTitle className="text-white">Conversas</SheetTitle>
        </SheetHeader>
        
        <div className="mt-4 space-y-4">
          {conversations.map((conversation) => (
            <div
              key={conversation.id}
              onClick={() => handleConversationClick(
                conversation.sender_id === user?.id ? conversation.receiver_id : conversation.sender_id
              )}
              className="flex items-start space-x-3 p-3 rounded-lg hover:bg-dark-lighter cursor-pointer"
            >
              <div className="relative flex-shrink-0">
                <img
                  src={conversation.profile.avatar_url || "/placeholder.svg"}
                  alt={conversation.profile.username || "Unknown User"}
                  className="h-12 w-12 rounded-full object-cover"
                />
                {conversation.profile.is_couple && (
                  <Flame className="absolute -right-1 -bottom-1 h-4 w-4 text-primary" />
                )}
              </div>

              <div className="flex-1 min-w-0">
                <div className="flex items-center justify-between">
                  <span className="font-semibold text-white truncate">
                    {conversation.profile.username}
                    {conversation.profile.is_couple && " 🔥 INTENSE"}
                  </span>
                  <span className="text-xs text-gray-400">
                    {formatDistanceToNow(new Date(conversation.created_at), {
                      addSuffix: true,
                      locale: ptBR
                    })}
                  </span>
                </div>
                
                <p className="text-sm text-gray-400 truncate">
                  {conversation.content}
                </p>

                {conversation.unread_count > 0 && (
                  <span className="inline-flex items-center justify-center h-5 w-5 text-xs bg-primary text-white rounded-full mt-1">
                    {conversation.unread_count}
                  </span>
                )}
              </div>
            </div>
          ))}
        </div>
      </SheetContent>
    </Sheet>
  );
}