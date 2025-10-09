import { Check, X, User } from "lucide-react";
import { OptimizedAvatar } from "@/components/optimized/OptimizedAvatar";
import { Button } from "@/components/ui/button";
import { Card, CardContent } from "@/components/ui/card";
import { useFriendRequests } from "@/hooks/useFriendRequests";
import { OptimizedLoader } from "@/components/common/OptimizedLoader";
import { useNavigate } from "react-router-dom";
import { toast } from "sonner";

export function FriendRequestsList() {
  const { pendingRequests, loading, acceptRequest, rejectRequest } = useFriendRequests();
  const navigate = useNavigate();

  const handleAccept = async (requestId: string, senderId: string) => {
    try {
      await acceptRequest(requestId);
      toast.success("Solicitação aceita!");
      // Navega para o chat direto com o usuário
      navigate(`/chat/direct/${senderId}`);
    } catch (error) {
      toast.error("Erro ao aceitar solicitação");
    }
  };

  if (loading) {
    return (
      <div className="flex items-center justify-center h-64">
        <OptimizedLoader text="Carregando solicitações..." />
      </div>
    );
  }

  if (pendingRequests.length === 0) {
    return (
      <div className="flex flex-col items-center justify-center h-64 text-muted-foreground">
        <p className="text-lg">Nenhuma solicitação pendente</p>
        <p className="text-sm mt-2">Quando alguém quiser conversar com você, aparecerá aqui</p>
      </div>
    );
  }

  return (
    <div className="space-y-3 p-4">
      {pendingRequests.map((request) => (
        <Card key={request.id} className="bg-dark-lighter border-gray-800">
          <CardContent className="p-4">
            <div className="flex items-center gap-4">
              <div 
                className="cursor-pointer hover:opacity-80 transition-opacity"
                onClick={() => navigate(`/perfil/${request.sender_id}`)}
              >
                <OptimizedAvatar
                  src={request.sender_profile?.avatar_url}
                  alt={request.sender_profile?.full_name || 'Usuário'}
                  fallback={request.sender_profile?.full_name?.charAt(0) || 'U'}
                  size={48}
                  className="h-12 w-12"
                />
              </div>
              
              <div 
                className="flex-1 min-w-0 cursor-pointer hover:opacity-80 transition-opacity"
                onClick={() => navigate(`/perfil/${request.sender_id}`)}
              >
                <p className="text-white font-medium truncate">
                  {request.sender_profile?.full_name || 'Usuário'}
                </p>
                <p className="text-sm text-muted-foreground truncate">
                  @{request.sender_profile?.username || 'username'}
                </p>
              </div>

              <div className="flex gap-2">
                <Button
                  size="icon"
                  variant="ghost"
                  className="h-10 w-10 bg-blue-500/20 hover:bg-blue-500/30 text-blue-500"
                  onClick={() => navigate(`/perfil/${request.sender_id}`)}
                  title="Ver perfil"
                >
                  <User className="h-5 w-5" />
                </Button>
                
                <Button
                  size="icon"
                  variant="ghost"
                  className="h-10 w-10 bg-green-500/20 hover:bg-green-500/30 text-green-500"
                  onClick={() => handleAccept(request.id, request.sender_id)}
                  title="Aceitar"
                >
                  <Check className="h-5 w-5" />
                </Button>
                
                <Button
                  size="icon"
                  variant="ghost"
                  className="h-10 w-10 bg-red-500/20 hover:bg-red-500/30 text-red-500"
                  onClick={() => rejectRequest(request.id)}
                  title="Recusar"
                >
                  <X className="h-5 w-5" />
                </Button>
              </div>
            </div>
          </CardContent>
        </Card>
      ))}
    </div>
  );
}
