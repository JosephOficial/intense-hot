import { useState, useEffect } from "react";
import { Button } from "@/components/ui/button";
import { Card, CardContent } from "@/components/ui/card";
import { X, Download, Smartphone } from "lucide-react";
import { toast } from "@/hooks/use-toast";

interface BeforeInstallPromptEvent extends Event {
  readonly platforms: string[];
  readonly userChoice: Promise<{
    outcome: 'accepted' | 'dismissed';
    platform: string;
  }>;
  prompt(): Promise<void>;
}

export const InstallAppPromo = () => {
  const [isVisible, setIsVisible] = useState(false);
  const [deferredPrompt, setDeferredPrompt] = useState<BeforeInstallPromptEvent | null>(null);
  const [isInstallable, setIsInstallable] = useState(false);

  useEffect(() => {
    // Listen for the beforeinstallprompt event
    const handleBeforeInstallPrompt = (e: Event) => {
      e.preventDefault();
      setDeferredPrompt(e as BeforeInstallPromptEvent);
      setIsInstallable(true);
    };

    window.addEventListener('beforeinstallprompt', handleBeforeInstallPrompt);

    // Show promo periodically (every 3 minutes)
    const checkAndShowPromo = () => {
      const lastShown = localStorage.getItem('app-promo-last-shown');
      const dismissed = localStorage.getItem('app-promo-dismissed');
      
      if (dismissed === 'true') return;
      
      const now = Date.now();
      const threeDaysAgo = now - (3 * 24 * 60 * 60 * 1000); // 3 days
      
      if (!lastShown || parseInt(lastShown) < threeDaysAgo) {
        setTimeout(() => {
          setIsVisible(true);
          localStorage.setItem('app-promo-last-shown', now.toString());
        }, 30000); // Show after 30 seconds
      }
    };

    checkAndShowPromo();

    // Set up periodic check (every 5 minutes)
    const interval = setInterval(() => {
      const dismissed = localStorage.getItem('app-promo-dismissed');
      if (dismissed !== 'true') {
        setIsVisible(true);
      }
    }, 5 * 60 * 1000);

    return () => {
      window.removeEventListener('beforeinstallprompt', handleBeforeInstallPrompt);
      clearInterval(interval);
    };
  }, []);

  const handleInstall = async () => {
    if (deferredPrompt) {
      deferredPrompt.prompt();
      const { outcome } = await deferredPrompt.userChoice;
      
      if (outcome === 'accepted') {
        toast({
          title: "Obrigado!",
          description: "O app INTENSE HOT está sendo instalado...",
        });
      }
      
      setDeferredPrompt(null);
      setIsVisible(false);
    } else {
      // Fallback for browsers that don't support PWA install
      toast({
        title: "Como instalar",
        description: "Use o menu do seu navegador para 'Adicionar à tela inicial' ou 'Instalar app'",
      });
    }
  };

  const handleDismiss = () => {
    setIsVisible(false);
  };

  const handleNeverShow = () => {
    localStorage.setItem('app-promo-dismissed', 'true');
    setIsVisible(false);
  };

  if (!isVisible) return null;

  return (
    <div className="fixed bottom-20 left-4 right-4 z-50 animate-fade-in">
      <Card className="bg-gradient-to-r from-primary/90 to-primary-glow/90 backdrop-blur-sm border-primary/20 shadow-lg">
        <CardContent className="p-4">
          <div className="flex items-start gap-3">
            <div className="flex-shrink-0 p-2 bg-white/10 rounded-lg">
              <Smartphone className="h-5 w-5 text-white" />
            </div>
            
            <div className="flex-1 text-white">
              <h3 className="font-semibold text-sm mb-1">
                Baixe nosso app INTENSE HOT! 🔥
              </h3>
              <p className="text-xs text-white/80 mb-3">
                Acesse mais rápido e tenha uma experiência completa na palma da sua mão!
              </p>
              
              <div className="flex gap-2">
                <Button
                  size="sm"
                  variant="secondary"
                  onClick={handleInstall}
                  className="bg-white/20 hover:bg-white/30 text-white border-0 text-xs"
                >
                  <Download className="h-3 w-3 mr-1" />
                  Instalar
                </Button>
                
                <Button
                  size="sm"
                  variant="ghost"
                  onClick={handleDismiss}
                  className="text-white/70 hover:text-white hover:bg-white/10 text-xs"
                >
                  Agora não
                </Button>
                
                <Button
                  size="sm"
                  variant="ghost"
                  onClick={handleNeverShow}
                  className="text-white/50 hover:text-white/70 hover:bg-white/10 text-xs"
                >
                  Não mostrar mais
                </Button>
              </div>
            </div>
            
            <Button
              size="sm"
              variant="ghost"
              onClick={handleDismiss}
              className="flex-shrink-0 p-1 text-white/70 hover:text-white hover:bg-white/10"
            >
              <X className="h-4 w-4" />
            </Button>
          </div>
        </CardContent>
      </Card>
    </div>
  );
};