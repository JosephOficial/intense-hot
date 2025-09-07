import { useState } from "react";
import { useUser } from "@supabase/auth-helpers-react";
import { supabase } from "@/integrations/supabase/client";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { useToast } from "@/components/ui/use-toast";

export function TestChat() {
  const [message, setMessage] = useState("");
  const [messages, setMessages] = useState<any[]>([]);
  const [isLoading, setIsLoading] = useState(false);
  const user = useUser();
  const { toast } = useToast();

  const testGroupId = "test-123";

  const sendMessage = async () => {
    if (!message.trim() || !user) return;

    setIsLoading(true);
    try {
      // Get user profile
      const { data: profile } = await supabase
        .from('profiles')
        .select('*')
        .eq('user_id', user.id)
        .maybeSingle();

      if (!profile) {
        toast({
          title: "Erro",
          description: "Perfil não encontrado",
          variant: "destructive",
        });
        return;
      }

      console.log("Sending message:", {
        content: message,
        group_id: testGroupId,
        room_id: testGroupId,
        user_id: user.id,
        type: 'text',
        profile_data: profile
      });

      const { data, error } = await supabase
        .from('messages')
        .insert({
          content: message,
          group_id: testGroupId,
          room_id: testGroupId,
          user_id: user.id,
          type: 'text',
          profile_data: profile
        })
        .select()
        .single();

      if (error) {
        console.error("Insert error:", error);
        toast({
          title: "Erro",
          description: `Erro ao enviar: ${error.message}`,
          variant: "destructive",
        });
        return;
      }

      console.log("Message sent:", data);
      toast({
        title: "Sucesso",
        description: "Mensagem enviada com sucesso!",
      });
      
      setMessage("");
      loadMessages();
    } catch (error) {
      console.error("Send error:", error);
      toast({
        title: "Erro",
        description: "Erro inesperado",
        variant: "destructive",
      });
    } finally {
      setIsLoading(false);
    }
  };

  const loadMessages = async () => {
    try {
      const { data, error } = await supabase
        .from('messages')
        .select('*')
        .eq('group_id', testGroupId)
        .order('created_at', { ascending: true });

      if (error) {
        console.error("Load error:", error);
        return;
      }

      console.log("Loaded messages:", data);
      setMessages(data || []);
    } catch (error) {
      console.error("Load messages error:", error);
    }
  };

  return (
    <div className="min-h-screen bg-dark text-white p-4">
      <h1 className="text-2xl font-bold mb-4">Teste de Chat</h1>
      
      <div className="mb-4">
        <Button onClick={loadMessages} variant="outline">
          Carregar Mensagens
        </Button>
      </div>

      <div className="bg-gray-800 p-4 rounded-lg mb-4 max-h-96 overflow-y-auto">
        <h2 className="text-lg font-semibold mb-2">Mensagens ({messages.length}):</h2>
        {messages.map((msg) => (
          <div key={msg.id} className="mb-2 p-2 bg-gray-700 rounded">
            <div className="text-sm text-gray-300">
              {msg.profile_data?.full_name || 'Usuário'} - {new Date(msg.created_at).toLocaleTimeString()}
            </div>
            <div>{msg.content}</div>
          </div>
        ))}
        {messages.length === 0 && (
          <p className="text-gray-400">Nenhuma mensagem ainda</p>
        )}
      </div>

      <div className="flex gap-2">
        <Input
          value={message}
          onChange={(e) => setMessage(e.target.value)}
          placeholder="Digite uma mensagem de teste..."
          disabled={isLoading}
          onKeyPress={(e) => e.key === 'Enter' && sendMessage()}
          className="flex-1"
        />
        <Button 
          onClick={sendMessage} 
          disabled={isLoading || !message.trim()}
        >
          {isLoading ? "Enviando..." : "Enviar"}
        </Button>
      </div>

      <div className="mt-4 text-sm text-gray-400">
        <p>User ID: {user?.id}</p>
        <p>Group ID: {testGroupId}</p>
      </div>
    </div>
  );
}

export default TestChat;