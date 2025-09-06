import { useState, useEffect } from "react";
import { useParams } from "react-router-dom";
import { WhatsAppSidebar } from "./WhatsAppSidebar";
import { WhatsAppChatArea } from "./WhatsAppChatArea";
import { useToast } from "@/components/ui/use-toast";

export function WhatsAppChat() {
  const { userId } = useParams();
  const [selectedConversation, setSelectedConversation] = useState<string | null>(userId || null);
  const [isMobile, setIsMobile] = useState(false);
  const { toast } = useToast();

  useEffect(() => {
    const checkMobile = () => {
      setIsMobile(window.innerWidth < 768);
    };
    
    checkMobile();
    window.addEventListener('resize', checkMobile);
    return () => window.removeEventListener('resize', checkMobile);
  }, []);

  useEffect(() => {
    if (userId) {
      setSelectedConversation(userId);
    }
  }, [userId]);

  const handleSelectConversation = (conversationId: string) => {
    setSelectedConversation(conversationId);
  };

  const handleNewMessage = (message: any) => {
    // Mostrar notificação toast para novas mensagens
    if (message.sender_id !== selectedConversation) {
      toast({
        title: "Nova mensagem",
        description: `${message.profile_data?.full_name}: ${message.content.substring(0, 50)}...`,
        duration: 3000,
      });
    }
  };

  return (
    <div className="whatsapp-container">
      {/* Sidebar - sempre visível no desktop, condicional no mobile */}
      <div className={`whatsapp-sidebar ${isMobile && selectedConversation ? 'hidden' : 'w-full md:w-80'}`}>
        <WhatsAppSidebar 
          selectedConversation={selectedConversation}
          onSelectConversation={handleSelectConversation}
          onNewMessage={handleNewMessage}
        />
      </div>

      {/* Área do Chat - visível quando há conversa selecionada */}
      {selectedConversation && (
        <div className={`flex-1 ${isMobile ? 'whatsapp-mobile-chat' : 'whatsapp-chat-container'}`}>
          <WhatsAppChatArea 
            conversationId={selectedConversation}
            onBack={isMobile ? () => setSelectedConversation(null) : undefined}
          />
        </div>
      )}

      {/* Placeholder quando nenhuma conversa está selecionada (desktop) */}
      {!selectedConversation && !isMobile && (
        <div className="flex-1 flex items-center justify-center whatsapp-chat-area">
          <div className="text-center text-muted-foreground">
            <div className="w-64 h-64 mx-auto mb-8 opacity-20">
              <svg viewBox="0 0 303 172" className="w-full h-full">
                <defs>
                  <linearGradient id="grad" x1="0%" y1="0%" x2="100%" y2="0%">
                    <stop offset="0%" stopColor="hsl(var(--whatsapp-green))" />
                    <stop offset="100%" stopColor="hsl(var(--whatsapp-teal))" />
                  </linearGradient>
                </defs>
                <path fill="url(#grad)" d="M229.221 12.925c-11.589-7.728-23.177-7.728-34.766 0L87.589 67.153c-11.589 7.728-23.177 23.177-23.177 38.634v76.869c0 15.457 11.588 30.906 23.177 38.634l106.866 54.228c11.589 7.728 23.177 7.728 34.766 0l106.866-54.228c11.589-7.728 23.177-23.177 23.177-38.634v-76.869c0-15.457-11.588-30.906-23.177-38.634L229.221 12.925z"/>
              </svg>
            </div>
            <h3 className="text-2xl font-light mb-2">Bem-vindo ao Chat</h3>
            <p className="text-lg">Selecione uma conversa para começar a conversar</p>
          </div>
        </div>
      )}
    </div>
  );
}