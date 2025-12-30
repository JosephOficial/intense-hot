import { useState, useRef } from 'react';
import { Plus, Trash2, Loader2 } from 'lucide-react';
import { useUserStickers } from '@/hooks/useUserStickers';
import { cn } from '@/lib/utils';

interface UserStickersTabProps {
  onStickerSelect: (url: string) => void;
  onClose: () => void;
}

export function UserStickersTab({ onStickerSelect, onClose }: UserStickersTabProps) {
  const fileInputRef = useRef<HTMLInputElement>(null);
  const { stickers, isLoading, uploadSticker, deleteSticker } = useUserStickers();
  const [hoveredSticker, setHoveredSticker] = useState<string | null>(null);

  const handleFileSelect = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;

    await uploadSticker.mutateAsync(file);
    e.target.value = ''; // Reset input
  };

  const handleStickerClick = (url: string) => {
    onStickerSelect(url);
    onClose();
  };

  if (isLoading) {
    return (
      <div className="flex justify-center items-center py-12">
        <Loader2 className="animate-spin h-8 w-8 text-primary" />
      </div>
    );
  }

  return (
    <div className="w-full p-4 bg-background/95 rounded-xl">
      <div className="flex items-center justify-between mb-4">
        <h3 className="font-semibold text-foreground">Minhas Figurinhas</h3>
        <span className="text-xs text-muted-foreground">{stickers.length}/50</span>
      </div>

      {/* Grid de Figurinhas */}
      <div className="grid grid-cols-3 gap-2 max-h-[300px] overflow-y-auto">
        {/* Botão Adicionar */}
        <button
          onClick={() => fileInputRef.current?.click()}
          disabled={stickers.length >= 50 || uploadSticker.isPending}
          className={cn(
            "aspect-square rounded-lg border-2 border-dashed border-border flex items-center justify-center",
            "hover:border-primary hover:bg-primary/5 transition-all",
            (stickers.length >= 50 || uploadSticker.isPending) && "opacity-50 cursor-not-allowed"
          )}
        >
          {uploadSticker.isPending ? (
            <Loader2 className="h-6 w-6 text-primary animate-spin" />
          ) : (
            <Plus className="h-8 w-8 text-muted-foreground" />
          )}
        </button>

        {/* Figurinhas do usuário */}
        {stickers.map((sticker) => (
          <div
            key={sticker.id}
            className="relative aspect-square group"
            onMouseEnter={() => setHoveredSticker(sticker.id)}
            onMouseLeave={() => setHoveredSticker(null)}
          >
            <img
              src={sticker.sticker_url}
              alt={sticker.sticker_name || 'Figurinha'}
              onClick={() => handleStickerClick(sticker.sticker_url)}
              className="w-full h-full object-cover rounded-lg cursor-pointer hover:ring-2 hover:ring-primary transition-all"
            />
            
            {/* Botão Deletar */}
            {hoveredSticker === sticker.id && (
              <button
                onClick={(e) => {
                  e.stopPropagation();
                  deleteSticker.mutate(sticker.id);
                }}
                disabled={deleteSticker.isPending}
                className="absolute top-1 right-1 bg-destructive text-destructive-foreground rounded-full p-1 hover:bg-destructive/90 transition-colors disabled:opacity-50"
              >
                <Trash2 className="h-3 w-3" />
              </button>
            )}
          </div>
        ))}
      </div>

      {/* Estado vazio */}
      {stickers.length === 0 && (
        <div className="text-center py-8">
          <p className="text-muted-foreground text-sm mb-2">
            Nenhuma figurinha ainda
          </p>
          <p className="text-muted-foreground/70 text-xs">
            Adicione figurinhas personalizadas para usar no chat
          </p>
        </div>
      )}

      {/* Input de arquivo (hidden) - aceita WebP animado */}
      <input
        ref={fileInputRef}
        type="file"
        accept=".webp,.awebp,image/webp"
        onChange={handleFileSelect}
        className="hidden"
      />

      <p className="text-xs text-muted-foreground text-center mt-4">
        WebP animado • 512x512px • Máx: 500KB • Limite: 50
      </p>
    </div>
  );
}
