import { useState, useEffect } from "react";
import { X } from "lucide-react";
import {
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog";
import { Button } from "@/components/ui/button";
import { Checkbox } from "@/components/ui/checkbox";

interface RoomVideoModalProps {
  roomId: string;
  roomName: string;
  open: boolean;
  onOpenChange: (open: boolean) => void;
}

export function RoomVideoModal({ roomId, roomName, open, onOpenChange }: RoomVideoModalProps) {
  const [dontShowAgain, setDontShowAgain] = useState(false);

  const handleClose = () => {
    if (dontShowAgain) {
      const now = new Date().getTime();
      localStorage.setItem(`room-video-${roomId}`, now.toString());
    }
    onOpenChange(false);
  };

  return (
    <Dialog open={open} onOpenChange={handleClose}>
      <DialogContent className="sm:max-w-[600px] bg-dark-lighter text-white">
        <DialogHeader>
          <DialogTitle className="text-xl font-bold">
            Como funciona a sala {roomName}
          </DialogTitle>
          <Button
            variant="ghost"
            className="absolute right-4 top-4 rounded-sm opacity-70 ring-offset-background transition-opacity hover:opacity-100"
            onClick={handleClose}
          >
            <X className="h-4 w-4" />
          </Button>
        </DialogHeader>

        <div className="aspect-video w-full bg-black rounded-lg overflow-hidden">
          <video
            className="w-full h-full object-cover"
            controls
            autoPlay
            src={`/videos/room-${roomId}-tutorial.mp4`}
          >
            Seu navegador não suporta o elemento de vídeo.
          </video>
        </div>

        <div className="flex items-center space-x-2 mt-4">
          <Checkbox
            id="dont-show"
            checked={dontShowAgain}
            onCheckedChange={(checked) => setDontShowAgain(checked as boolean)}
          />
          <label
            htmlFor="dont-show"
            className="text-sm font-medium leading-none peer-disabled:cursor-not-allowed peer-disabled:opacity-70"
          >
            Não mostrar novamente
          </label>
        </div>
      </DialogContent>
    </Dialog>
  );
}