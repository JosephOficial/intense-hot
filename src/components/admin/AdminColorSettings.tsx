import { useState } from "react";
import { Button } from "@/components/ui/button";
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogTrigger } from "@/components/ui/dialog";
import { Label } from "@/components/ui/label";
import { Input } from "@/components/ui/input";
import { Palette, Check } from "lucide-react";
import { useAdminCheck, useUpdateAdminColors } from "@/hooks/useAdminCheck";
import { toast } from "sonner";

interface AdminColorSettingsProps {
  userId: string;
  children?: React.ReactNode;
}

const PRESET_LINE_COLORS = [
  '#ff0000', // Vermelho
  '#00ff00', // Verde
  '#0088ff', // Azul
  '#ff00ff', // Magenta
  '#ffaa00', // Laranja
  '#00ffff', // Ciano
  '#ff1493', // Pink
  '#9400d3', // Roxo
];

const PRESET_TEXT_COLORS = [
  '#ffffff', // Branco
  '#ffff00', // Amarelo
  '#00ff00', // Verde
  '#ff6600', // Laranja
  '#ff69b4', // Pink
  '#00ffff', // Ciano
];

export function AdminColorSettings({ userId, children }: AdminColorSettingsProps) {
  const { data: adminInfo } = useAdminCheck(userId);
  const updateColors = useUpdateAdminColors();
  
  const [lineColor, setLineColor] = useState(adminInfo?.lineColor || '#ff0000');
  const [textColor, setTextColor] = useState(adminInfo?.textColor || '#ffffff');
  const [open, setOpen] = useState(false);

  if (!adminInfo?.isAdmin) return null;

  const handleSave = async () => {
    try {
      await updateColors.mutateAsync({ userId, lineColor, textColor });
      toast.success("Cores atualizadas com sucesso!");
      setOpen(false);
    } catch (error) {
      toast.error("Erro ao atualizar cores");
    }
  };

  return (
    <Dialog open={open} onOpenChange={setOpen}>
      <DialogTrigger asChild>
        {children || (
          <Button variant="ghost" size="sm" className="gap-2">
            <Palette className="h-4 w-4" />
            Cores Admin
          </Button>
        )}
      </DialogTrigger>
      <DialogContent className="max-w-sm">
        <DialogHeader>
          <DialogTitle className="flex items-center gap-2">
            <Palette className="h-5 w-5" />
            Personalizar Cores Admin
          </DialogTitle>
        </DialogHeader>

        <div className="space-y-6 py-4">
          {/* Line Color */}
          <div className="space-y-3">
            <Label>Cor da Linha Piscante</Label>
            <div className="flex flex-wrap gap-2">
              {PRESET_LINE_COLORS.map((color) => (
                <button
                  key={color}
                  onClick={() => setLineColor(color)}
                  className="relative h-8 w-8 rounded-full border-2 transition-transform hover:scale-110"
                  style={{ 
                    backgroundColor: color,
                    borderColor: lineColor === color ? 'white' : 'transparent'
                  }}
                >
                  {lineColor === color && (
                    <Check className="absolute inset-0 m-auto h-4 w-4 text-white drop-shadow-lg" />
                  )}
                </button>
              ))}
            </div>
            <div className="flex items-center gap-2">
              <Input
                type="color"
                value={lineColor}
                onChange={(e) => setLineColor(e.target.value)}
                className="h-10 w-16 cursor-pointer p-1"
              />
              <Input
                type="text"
                value={lineColor}
                onChange={(e) => setLineColor(e.target.value)}
                placeholder="#ff0000"
                className="flex-1"
              />
            </div>
          </div>

          {/* Text Color */}
          <div className="space-y-3">
            <Label>Cor do Texto</Label>
            <div className="flex flex-wrap gap-2">
              {PRESET_TEXT_COLORS.map((color) => (
                <button
                  key={color}
                  onClick={() => setTextColor(color)}
                  className="relative h-8 w-8 rounded-full border-2 transition-transform hover:scale-110"
                  style={{ 
                    backgroundColor: color,
                    borderColor: textColor === color ? 'hsl(var(--primary))' : 'hsl(var(--border))'
                  }}
                >
                  {textColor === color && (
                    <Check className="absolute inset-0 m-auto h-4 w-4 text-black drop-shadow-lg" />
                  )}
                </button>
              ))}
            </div>
            <div className="flex items-center gap-2">
              <Input
                type="color"
                value={textColor}
                onChange={(e) => setTextColor(e.target.value)}
                className="h-10 w-16 cursor-pointer p-1"
              />
              <Input
                type="text"
                value={textColor}
                onChange={(e) => setTextColor(e.target.value)}
                placeholder="#ffffff"
                className="flex-1"
              />
            </div>
          </div>

          {/* Preview */}
          <div className="space-y-2">
            <Label>Pré-visualização</Label>
            <div 
              className="rounded-lg p-4 bg-background"
              style={{ 
                '--admin-line-color': lineColor,
                '--admin-text-color': textColor 
              } as React.CSSProperties}
            >
              <div className="admin-neon-line w-full mb-2" />
              <p className="admin-text-glow text-center py-2">
                Mensagem de exemplo do ADM
              </p>
              <div className="admin-neon-line w-full mt-2" />
            </div>
          </div>

          <Button 
            onClick={handleSave} 
            className="w-full"
            disabled={updateColors.isPending}
          >
            {updateColors.isPending ? "Salvando..." : "Salvar Cores"}
          </Button>
        </div>
      </DialogContent>
    </Dialog>
  );
}
