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
      <DialogContent className="sm:max-w-[600px] bg-dark-lighter/90 backdrop-blur-md border border-primary/20 text-white shadow-xl shadow-primary/10">
        <DialogHeader>
          <DialogTitle className="text-xl font-bold text-primary">
            Como funciona a sala {roomName}
          </DialogTitle>
          <Button
            variant="ghost"
            className="absolute right-4 top-4 rounded-full opacity-70 ring-offset-background transition-opacity hover:opacity-100 hover:bg-primary/20"
            onClick={handleClose}
          >
            <X className="h-4 w-4" />
          </Button>
        </DialogHeader>

        <div className="aspect-video w-full bg-black/80 rounded-lg overflow-hidden border border-primary/10">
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
            className="border-primary/50 data-[state=checked]:bg-primary data-[state=checked]:text-dark"
          />
          <label
            htmlFor="dont-show"
            className="text-sm font-medium leading-none peer-disabled:cursor-not-allowed peer-disabled:opacity-70 text-gray-300"
          >
            Não mostrar novamente
          </label>
        </div>
      </DialogContent>
    </Dialog>
  );
}