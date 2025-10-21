import { useState, useEffect } from "react";
import {
  Sheet,
  SheetContent,
  SheetHeader,
  SheetTitle,
} from "@/components/ui/sheet";
import { Button } from "@/components/ui/button";
import { Label } from "@/components/ui/label";
import { Switch } from "@/components/ui/switch";
import { supabase } from "@/integrations/supabase/client";
import { useToast } from "@/components/ui/use-toast";
import { Timer, Trash2 } from "lucide-react";

interface RoomSettingsProps {
  open: boolean;
  onOpenChange: (open: boolean) => void;
  roomId: string;
  isCreator: boolean;
  onStartCountdown: () => void;
}

export function RoomSettings({ 
  open, 
  onOpenChange, 
  roomId,
  isCreator,
  onStartCountdown
}: RoomSettingsProps) {
  const [autoCleanEnabled, setAutoCleanEnabled] = useState(false);
  const { toast } = useToast();

  const handleStartCountdown = async () => {
    try {
      // Desativar countdowns anteriores
      await supabase
        .from('room_countdowns')
        .update({ is_active: false })
        .eq('room_id', roomId)
        .eq('is_active', true);

      // Criar novo countdown
      const { error } = await supabase
        .from('room_countdowns')
        .insert({
          room_id: roomId,
          duration_seconds: 9,
          is_active: true
        });

      if (error) throw error;

      toast({
        title: "Contagem iniciada!",
        description: "As mensagens serão apagadas em 9 segundos"
      });

      onStartCountdown();
      onOpenChange(false);
    } catch (error: any) {
      toast({
        title: "Erro",
        description: error.message,
        variant: "destructive"
      });
    }
  };

  return (
    <Sheet open={open} onOpenChange={onOpenChange}>
      <SheetContent className="w-full sm:max-w-md bg-dark-lighter text-white border-white/10">
        <SheetHeader>
          <SheetTitle className="text-white">Configurações da Sala</SheetTitle>
        </SheetHeader>

        {isCreator && (
          <div className="space-y-6 mt-6">
            {/* Privacy Settings */}
            <div className="space-y-4">
              <h3 className="font-semibold text-white">Privacidade</h3>
              
              <div className="flex items-center justify-between p-4 bg-dark rounded-lg">
                <div className="space-y-1">
                  <Label className="text-white">Limpeza Automática</Label>
                  <p className="text-sm text-gray-400">
                    Ativar limpeza automática de mensagens
                  </p>
                </div>
                <Switch
                  checked={autoCleanEnabled}
                  onCheckedChange={setAutoCleanEnabled}
                />
              </div>

              {autoCleanEnabled && (
                <div className="p-4 bg-dark rounded-lg space-y-3">
                  <div className="flex items-center gap-2 text-primary">
                    <Timer className="h-5 w-5" />
                    <span className="font-semibold">Iniciar Contagem Regressiva</span>
                  </div>
                  <p className="text-sm text-gray-400">
                    Ao iniciar, todas as mensagens da sala serão apagadas após 9 segundos
                  </p>
                  <Button
                    onClick={handleStartCountdown}
                    className="w-full bg-primary hover:bg-primary/90"
                  >
                    <Trash2 className="h-4 w-4 mr-2" />
                    Iniciar Contagem (9s)
                  </Button>
                </div>
              )}
            </div>
          </div>
        )}

        {!isCreator && (
          <div className="mt-6 p-4 bg-dark rounded-lg text-center text-gray-400">
            <p>Apenas o criador da sala pode modificar as configurações</p>
          </div>
        )}
      </SheetContent>
    </Sheet>
  );
}
