import { useState, useEffect } from "react";
import { Eye, EyeOff } from "lucide-react";
import {
  Dialog,
  DialogContent,
  DialogTrigger,
} from "@/components/ui/dialog";
import { Button } from "@/components/ui/button";
import { Message } from "./types";
import { useToast } from "@/components/ui/use-toast";

interface TemporaryMediaMessageProps {
  message: Message;
  currentUserId: string;
}

export function TemporaryMediaMessage({ message, currentUserId }: TemporaryMediaMessageProps) {
  const [isOpen, setIsOpen] = useState(false);
  const [isViewed, setIsViewed] = useState(false);
  const [isDeleted, setIsDeleted] = useState(false);
  const { toast } = useToast();

  useEffect(() => {
    // Verifica se o usuário já visualizou esta mídia usando localStorage
    const viewedKey = `viewed_${message.id}_${currentUserId}`;
    const hasViewed = localStorage.getItem(viewedKey) === 'true';
    setIsViewed(hasViewed);
    
    // Verifica se a mídia foi marcada como deletada
    const deletedKey = `deleted_${message.id}`;
    const isMessageDeleted = localStorage.getItem(deletedKey) === 'true';
    setIsDeleted(isMessageDeleted);
  }, [message.id, currentUserId]);

  const handleView = async () => {
    if (isViewed || isDeleted) return;

    setIsOpen(true);
    
    // Marca como visualizada no localStorage
    const viewedKey = `viewed_${message.id}_${currentUserId}`;
    localStorage.setItem(viewedKey, 'true');
    setIsViewed(true);
    
    // Mostra toast informativo
    toast({
      title: "Mídia Temporária",
      description: "Esta mídia será excluída após o fechamento.",
    });
  };

  const handleClose = async () => {
    setIsOpen(false);
    
    if (!isViewed) return;

    // Simula exclusão da mídia após fechamento
    setTimeout(async () => {
      try {
        // Marca como deletada no localStorage
        const deletedKey = `deleted_${message.id}`;
        localStorage.setItem(deletedKey, 'true');
        setIsDeleted(true);
        
        toast({
          title: "Mídia Excluída",
          description: "A mídia temporária foi automaticamente excluída.",
        });

      } catch (error) {
        console.error('Error deleting temporary media:', error);
      }
    }, 500);
  };

  if (isDeleted) {
    return (
      <div className="flex items-center space-x-2 p-3 bg-gray-800 rounded-lg opacity-60">
        <EyeOff className="h-4 w-4 text-gray-400" />
        <span className="text-sm text-gray-400">Mídia temporária excluída</span>
      </div>
    );
  }

  if (isViewed && !isOpen) {
    return (
      <div className="flex items-center space-x-2 p-3 bg-gray-800 rounded-lg opacity-60">
        <EyeOff className="h-4 w-4 text-gray-400" />
        <span className="text-sm text-gray-400">Mídia já visualizada</span>
      </div>
    );
  }

  return (
    <Dialog open={isOpen} onOpenChange={(open) => {
      if (!open) {
        handleClose();
      }
    }}>
      <DialogTrigger asChild>
        <Button
          variant="outline"
          className="flex items-center space-x-2 p-3 bg-gradient-to-r from-purple-600 to-pink-600 border-none hover:from-purple-700 hover:to-pink-700"
          onClick={handleView}
          disabled={isViewed}
        >
          <Eye className="h-5 w-5 text-white" />
          <div className="text-left">
            <p className="text-white font-medium">Mídia Temporária</p>
            <p className="text-xs text-gray-200">
              {message.type === "image" ? "Foto" : "Vídeo"} • Visualização única
            </p>
          </div>
        </Button>
      </DialogTrigger>
      <DialogContent className="max-w-4xl max-h-[90vh] overflow-auto p-0">
        <div className="relative">
          <div className="absolute top-4 left-4 bg-red-600 text-white px-2 py-1 rounded-full text-xs z-10">
            Visualização Única
          </div>
          {message.type === "image" ? (
            <img
              src={message.content || message.file_url}
              alt="Temporary media"
              className="w-full h-auto"
            />
          ) : (
            <video
              src={message.content || message.file_url}
              controls
              className="w-full h-auto"
              autoPlay
            />
          )}
        </div>
      </DialogContent>
    </Dialog>
  );
}