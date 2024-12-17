import { useState, useEffect, useRef } from "react";
import { Dialog, DialogContent } from "@/components/ui/dialog";
import { Button } from "@/components/ui/button";
import { X } from "lucide-react";
import { useToast } from "@/components/ui/use-toast";

export function VideoTutorial() {
  const [open, setOpen] = useState(false);
  const videoRef = useRef<HTMLVideoElement>(null);
  const { toast } = useToast();
  
  useEffect(() => {
    const hasWatched = localStorage.getItem("roomsTutorialWatched");
    if (!hasWatched) {
      setOpen(true);
    }
  }, []);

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

  const handleDontShowAgain = () => {
    localStorage.setItem("roomsTutorialWatched", "true");
    setOpen(false);
    toast({
      title: "Preferência salva",
      description: "O tutorial não será exibido novamente",
    });
  };

  return (
    <Dialog open={open} onOpenChange={setOpen}>
      <DialogContent className="sm:max-w-[800px] p-0">
        <div className="relative w-full">
          <Button
            variant="ghost"
            size="icon"
            className="absolute right-2 top-2 z-50"
            onClick={() => setOpen(false)}
          >
            <X className="h-4 w-4" />
          </Button>
          
          <div className="p-6 space-y-6">
            <div className="aspect-video relative rounded-lg overflow-hidden">
              <video
                ref={videoRef}
                controls
                autoPlay
                className="w-full h-full"
                poster="/placeholder.svg"
              >
                <source
                  src="https://your-video-url.mp4"
                  type="video/mp4"
                />
                Seu navegador não suporta a reprodução de vídeos.
              </video>
            </div>

            <div className="flex justify-between items-center">
              <Button
                variant="outline"
                onClick={handleDontShowAgain}
              >
                Não mostrar novamente
              </Button>
              <Button
                onClick={() => setOpen(false)}
              >
                Fechar
              </Button>
            </div>
          </div>
        </div>
      </DialogContent>
    </Dialog>
  );
}