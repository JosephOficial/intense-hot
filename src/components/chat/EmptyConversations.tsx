import { MessageCircle, Users, Sparkles } from "lucide-react";
import { Button } from "@/components/ui/button";

export function EmptyConversations() {
  return (
    <div className="flex flex-col items-center justify-center px-8 py-16 text-center">
      {/* Animated icon container */}
      <div className="relative mb-6">
        <div className="absolute inset-0 bg-primary/20 rounded-full blur-xl animate-pulse" />
        <div className="relative bg-card/80 p-6 rounded-full border border-border/50">
          <MessageCircle className="h-12 w-12 text-primary" />
        </div>
        <Sparkles className="absolute -top-2 -right-2 h-6 w-6 text-primary/70 animate-bounce" />
      </div>
      
      {/* Content */}
      <h3 className="text-xl font-semibold text-foreground mb-2">
        Suas conversas aparecerão aqui
      </h3>
      
      <p className="text-muted-foreground mb-6 max-w-sm leading-relaxed">
        Comece a conversar com outros usuários para ver suas mensagens privadas organizadas neste espaço
      </p>
      
      {/* Action buttons */}
      <div className="flex flex-col sm:flex-row gap-3">
        <Button 
          variant="default" 
          className="flex items-center gap-2 rounded-xl px-6 py-3"
        >
          <Users className="h-4 w-4" />
          Explorar Perfis
        </Button>
        
        <Button 
          variant="outline" 
          className="flex items-center gap-2 rounded-xl px-6 py-3 border-border/50"
        >
          <MessageCircle className="h-4 w-4" />
          Salas de Chat
        </Button>
      </div>
      
      {/* Decorative elements */}
      <div className="absolute inset-0 overflow-hidden pointer-events-none">
        <div className="absolute top-1/4 left-1/4 w-32 h-32 bg-primary/5 rounded-full blur-2xl" />
        <div className="absolute bottom-1/4 right-1/4 w-24 h-24 bg-primary/3 rounded-full blur-xl" />
      </div>
    </div>
  );
}