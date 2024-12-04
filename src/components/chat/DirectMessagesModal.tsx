import { Dialog, DialogContent } from "@/components/ui/dialog";
import { ConversationItem } from "./ConversationItem";
import { useEffect, useState } from "react";
import { supabase } from "@/integrations/supabase/client";
import { useSession } from "@supabase/auth-helpers-react";
import { Search } from "lucide-react";
import { useToast } from "../ui/use-toast";

interface DirectMessagesModalProps {
  open: boolean;
  onOpenChange: (open: boolean) => void;
}

export function DirectMessagesModal({ open, onOpenChange }: DirectMessagesModalProps) {
  const session = useSession();
  const { toast } = useToast();
  const [conversations, setConversations] = useState<any[]>([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    if (session?.user && open) {
      fetchConversations();
    }
  }, [session?.user, open]);

  const fetchConversations = async () => {
    try {
      const { data, error } = await supabase
        .from('direct_messages')
        .select('*')
        .or(`sender_id.eq.${session?.user.id},receiver_id.eq.${session?.user.id}`)
        .order('created_at', { ascending: false });

      if (error) throw error;

      // Group messages by conversation and get the latest message
      const conversationsMap = new Map();
      data?.forEach(message => {
        const otherId = message.sender_id === session?.user.id ? message.receiver_id : message.sender_id;
        if (!conversationsMap.has(otherId) || new Date(message.created_at) > new Date(conversationsMap.get(otherId).created_at)) {
          conversationsMap.set(otherId, message);
        }
      });

      setConversations(Array.from(conversationsMap.values()));
      setLoading(false);
    } catch (error) {
      console.error('Error fetching conversations:', error);
      toast({
        title: "Erro",
        description: "Não foi possível carregar as conversas",
        variant: "destructive",
      });
    }
  };

  const handleSelectConversation = (userId: string) => {
    // Navigate to the chat with this user
    window.location.href = `/chat/direct/${userId}`;
  };

  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent className="max-w-md p-0 bg-dark">
        <div className="flex flex-col h-[80vh]">
          {/* Header */}
          <div className="p-4 border-b border-gray-800">
            <h2 className="text-xl font-semibold text-white">Mensagens Privadas</h2>
          </div>

          {/* Search Bar */}
          <div className="p-4 border-b border-gray-800">
            <div className="relative">
              <Search className="absolute left-3 top-1/2 transform -translate-y-1/2 text-gray-400 h-5 w-5" />
              <input
                type="text"
                placeholder="Pesquisar"
                className="w-full pl-10 pr-4 py-2 bg-dark-lighter rounded-full text-white placeholder-gray-400 focus:outline-none focus:ring-2 focus:ring-primary/20"
              />
            </div>
          </div>

          {/* Conversations List */}
          <div className="flex-1 overflow-y-auto">
            {loading ? (
              <div className="flex items-center justify-center h-full">
                <div className="animate-spin rounded-full h-8 w-8 border-b-2 border-primary"></div>
              </div>
            ) : conversations.length > 0 ? (
              conversations.map((conversation) => (
                <ConversationItem
                  key={conversation.id}
                  conversation={conversation}
                  currentUserId={session?.user.id}
                  onSelect={handleSelectConversation}
                />
              ))
            ) : (
              <div className="flex flex-col items-center justify-center h-full text-gray-400 p-4">
                <p>Nenhuma mensagem ainda</p>
                <p className="text-sm">Suas conversas privadas aparecerão aqui</p>
              </div>
            )}
          </div>
        </div>
      </DialogContent>
    </Dialog>
  );
}