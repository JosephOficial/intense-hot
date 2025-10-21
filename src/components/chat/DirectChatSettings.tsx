import { useState } from "react";
import {
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog";
import { Label } from "@/components/ui/label";
import { Switch } from "@/components/ui/switch";
import { Timer } from "lucide-react";

interface DirectChatSettingsProps {
  open: boolean;
  onOpenChange: (open: boolean) => void;
  temporaryMessagesEnabled: boolean;
  onToggleTemporary: (enabled: boolean) => void;
}

export function DirectChatSettings({ 
  open, 
  onOpenChange,
  temporaryMessagesEnabled,
  onToggleTemporary
}: DirectChatSettingsProps) {
  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent className="sm:max-w-md bg-dark-lighter text-white border-white/10">
        <DialogHeader>
          <DialogTitle className="text-white">Configurações da Conversa</DialogTitle>
        </DialogHeader>

        <div className="space-y-6 mt-4">
          {/* Temporary Messages */}
          <div className="space-y-4">
            <h3 className="font-semibold text-white">Privacidade</h3>
            
            <div className="flex items-center justify-between p-4 bg-dark rounded-lg">
              <div className="space-y-1 flex-1 pr-4">
                <div className="flex items-center gap-2">
                  <Timer className="h-4 w-4 text-primary" />
                  <Label className="text-white">Mensagens Temporárias</Label>
                </div>
                <p className="text-sm text-gray-400">
                  Mensagens serão apagadas após 9 segundos
                </p>
              </div>
              <Switch
                checked={temporaryMessagesEnabled}
                onCheckedChange={onToggleTemporary}
              />
            </div>

            {temporaryMessagesEnabled && (
              <div className="p-3 bg-primary/10 border border-primary/20 rounded-lg">
                <p className="text-sm text-primary">
                  ⚠️ Todas as novas mensagens enviadas serão automaticamente apagadas após 9 segundos
                </p>
              </div>
            )}
          </div>
        </div>
      </DialogContent>
    </Dialog>
  );
}
