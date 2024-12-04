import { Image, Video } from "lucide-react";
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuTrigger,
} from "@/components/ui/dropdown-menu";
import { Button } from "@/components/ui/button";

interface MediaSelectionMenuProps {
  onImageSelect: () => void;
  onVideoSelect: () => void;
}

export function MediaSelectionMenu({ onImageSelect, onVideoSelect }: MediaSelectionMenuProps) {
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
      <DropdownMenuContent align="start" className="w-48">
        <DropdownMenuItem onClick={onImageSelect} className="cursor-pointer">
          <Image className="mr-2 h-4 w-4" />
          <span>Send Photo</span>
        </DropdownMenuItem>
        <DropdownMenuItem onClick={onVideoSelect} className="cursor-pointer">
          <Video className="mr-2 h-4 w-4" />
          <span>Send Video</span>
        </DropdownMenuItem>
      </DropdownMenuContent>
    </DropdownMenu>
  );
}