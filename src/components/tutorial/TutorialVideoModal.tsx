import { useState, useEffect, useRef } from "react";
import { Dialog, DialogContent } from "@/components/ui/dialog";
import { Button } from "@/components/ui/button";
import { X } from "lucide-react";
import { useToast } from "@/components/ui/use-toast";

interface TutorialVideoModalProps {
  open: boolean;
  onOpenChange: (open: boolean) => void;
}

export function TutorialVideoModal({ open, onOpenChange }: TutorialVideoModalProps) {
  const [shouldNeverShow, setShouldNeverShow] = useState(false);
  const videoRef = useRef<HTMLVideoElement>(null);
  const { toast } = useToast();

  useEffect(() => {
    const handleVisibilityChange = () => {
      if (document.hidden && videoRef.current) {
        videoRef.current.pause();
      }
    };

    document.addEventListener("visibilitychange", handleVisibilityChange);
    return () => {
      document.removeEventListener("visibilitychange", handleVisibilityChange);
    };
  }, []);

  const handleClose = () => {
    if (shouldNeverShow) {
      localStorage.setItem("tutorialVideoWatched", "true");
      toast({
        description: "O vídeo tutorial não será mais exibido",
      });
    }
    onOpenChange(false);
  };

  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent className="sm:max-w-[800px] p-0">
        <div className="relative w-full aspect-video">
          <video
            ref={videoRef}
            autoPlay
            controls
            className="w-full h-full"
            src="/tutorial.mp4"
            onEnded={handleClose}
          >
            Seu navegador não suporta a reprodução de vídeos.
          </video>
          <Button
            variant="ghost"
            size="icon"
            className="absolute top-2 right-2 rounded-full bg-black/60 hover:bg-black/80"
            onClick={handleClose}
          >
            <X className="h-4 w-4" />
          </Button>
        </div>
        <div className="p-4 space-y-4">
          <div className="flex items-center space-x-2">
            <input
              type="checkbox"
              id="neverShow"
              checked={shouldNeverShow}
              onChange={(e) => setShouldNeverShow(e.target.checked)}
              className="rounded border-gray-300"
            />
            <label htmlFor="neverShow" className="text-sm text-gray-600 dark:text-gray-400">
              Não mostrar novamente
            </label>
          </div>
        </div>
      </DialogContent>
    </Dialog>
  );
}