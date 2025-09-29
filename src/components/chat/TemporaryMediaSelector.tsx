import { Clock, Image, Video } from "lucide-react";
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuTrigger,
  DropdownMenuSeparator,
} from "@/components/ui/dropdown-menu";
import { Button } from "@/components/ui/button";

interface TemporaryMediaSelectorProps {
  onImageSelect: () => void;
  onVideoSelect: () => void;
  onTemporaryImageSelect: () => void;
  onTemporaryVideoSelect: () => void;
}

export function TemporaryMediaSelector({ 
  onImageSelect, 
  onVideoSelect, 
  onTemporaryImageSelect, 
  onTemporaryVideoSelect 
}: TemporaryMediaSelectorProps) {
  return (
    <DropdownMenu>
      <DropdownMenuTrigger asChild>
        <Button
          variant="ghost"
          size="icon"
          className="chat-action-button text-gray-400 rounded-full"
        >
          <Image className="h-6 w-6" />
        </Button>
      </DropdownMenuTrigger>
      <DropdownMenuContent align="start" className="w-56 bg-background border border-border shadow-lg backdrop-blur-sm">
        <DropdownMenuItem onClick={onImageSelect} className="cursor-pointer">
          <Image className="mr-2 h-4 w-4" />
          <span>Enviar Foto</span>
        </DropdownMenuItem>
        <DropdownMenuItem onClick={onVideoSelect} className="cursor-pointer">
          <Video className="mr-2 h-4 w-4" />
          <span>Enviar Vídeo</span>
        </DropdownMenuItem>
        
        <DropdownMenuSeparator />
        
        <DropdownMenuItem onClick={onTemporaryImageSelect} className="cursor-pointer bg-gradient-to-r from-purple-600/20 to-pink-600/20">
          <Clock className="mr-2 h-4 w-4 text-purple-400" />
          <div>
            <span className="text-purple-400 font-medium">Foto Temporária</span>
            <p className="text-xs text-gray-400">Visualização única</p>
          </div>
        </DropdownMenuItem>
        <DropdownMenuItem onClick={onTemporaryVideoSelect} className="cursor-pointer bg-gradient-to-r from-purple-600/20 to-pink-600/20">
          <Clock className="mr-2 h-4 w-4 text-purple-400" />
          <div>
            <span className="text-purple-400 font-medium">Vídeo Temporário</span>
            <p className="text-xs text-gray-400">Visualização única</p>
          </div>
        </DropdownMenuItem>
      </DropdownMenuContent>
    </DropdownMenu>
  );
}