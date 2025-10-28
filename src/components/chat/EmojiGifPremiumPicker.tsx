import { useState } from "react";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { Input } from "@/components/ui/input";
import { Loader2, Sparkles, Image as ImageIcon, Smile } from "lucide-react";
import data from '@emoji-mart/data';
import Picker from '@emoji-mart/react';
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog";

interface EmojiGifPremiumPickerProps {
  onEmojiSelect: (emoji: any) => void;
  onGifSelect: (url: string) => void;
  onPremiumEmoticonSelect: (emoticon: PremiumEmoticon) => void;
  onClose: () => void;
  hasPremiumAccess?: boolean;
}

export interface PremiumEmoticon {
  id: string;
  name: string;
  url: string;
  preview: string;
}

const GIPHY_API_KEY = "dc6zaTOxFJmzC"; // Public demo key

// 5 emoticons premium personalizados
export const PREMIUM_EMOTICONS: PremiumEmoticon[] = [
  {
    id: "fire-love",
    name: "Amor em Chamas",
    url: "https://media.giphy.com/media/v1.Y2lkPTc5MGI3NjExcXN6eHBqZGt3Zjk4dDJ6MzBsMmZoYzVqN3l6NGE5eHFxcjZ5ZGF5eCZlcD12MV9pbnRlcm5hbF9naWZfYnlfaWQmY3Q9cw/3o6Zt6PW6Vup7cTiEw/giphy.gif",
    preview: "🔥❤️"
  },
  {
    id: "dancing-party",
    name: "Festa Animada",
    url: "https://media.giphy.com/media/v1.Y2lkPTc5MGI3NjExMmFxazF3bnB6Z3BjbWl2dGQ5cHdxaGxpbWRqdzF5dGQxYjZsZTJ5biZlcD12MV9pbnRlcm5hbF9naWZfYnlfaWQmY3Q9cw/l0HlNQ03J5JxX6lva/giphy.gif",
    preview: "🎉💃"
  },
  {
    id: "sexy-wink",
    name: "Piscadinha Sexy",
    url: "https://media.giphy.com/media/v1.Y2lkPTc5MGI3NjExNHJxdGxpMzh5bWFzaGFndHN2Y2J2eGpkZmF3Y2JmcjN3aHN6MTB3eiZlcD12MV9pbnRlcm5hbF9naWZfYnlfaWQmY3Q9cw/xUPGcC0R9QjyxkPnS8/giphy.gif",
    preview: "😘✨"
  },
  {
    id: "naughty-devil",
    name: "Diabinho Safado",
    url: "https://media.giphy.com/media/v1.Y2lkPTc5MGI3NjExZGNkcjR5eTFjbmNxZ25iOHh1d2RkbHl6NjB0aWN6YWJzd2o5YW5tciZlcD12MV9pbnRlcm5hbF9naWZfYnlfaWQmY3Q9cw/3ohhworAhxSEHT3zDa/giphy.gif",
    preview: "😈🔥"
  },
  {
    id: "romantic-heart",
    name: "Coração Romântico",
    url: "https://media.giphy.com/media/v1.Y2lkPTc5MGI3NjExcWh6MWt6dGJtOGZ0aWg5bXBkaDJ5eGx3eTU1ZXh6a2l6Y3R6d2praCZlcD12MV9pbnRlcm5hbF9naWZfYnlfaWQmY3Q9cw/3o7qDSOvfaCO9b3MlO/giphy.gif",
    preview: "💕💖"
  }
];

export function EmojiGifPremiumPicker({ 
  onEmojiSelect, 
  onGifSelect, 
  onPremiumEmoticonSelect,
  onClose,
  hasPremiumAccess = false 
}: EmojiGifPremiumPickerProps) {
  const [search, setSearch] = useState("");
  const [gifs, setGifs] = useState<string[]>([]);
  const [loading, setLoading] = useState(false);
  const [showPremiumDialog, setShowPremiumDialog] = useState(false);
  const [selectedEmoticon, setSelectedEmoticon] = useState<PremiumEmoticon | null>(null);

  const fetchGifs = async (q: string) => {
    setLoading(true);
    const url = `https://api.giphy.com/v1/gifs/search?api_key=${GIPHY_API_KEY}&q=${encodeURIComponent(
      q
    )}&limit=12&rating=pg`;
    const res = await fetch(url);
    const data = await res.json();
    setGifs(data.data.map((gif: any) => gif.images.fixed_height.url));
    setLoading(false);
  };

  const handleSearch = (e: React.FormEvent) => {
    e.preventDefault();
    if (search.trim()) {
      fetchGifs(search);
    }
  };

  const handlePremiumEmoticonClick = (emoticon: PremiumEmoticon) => {
    if (hasPremiumAccess) {
      onPremiumEmoticonSelect(emoticon);
      onClose();
    } else {
      setSelectedEmoticon(emoticon);
      setShowPremiumDialog(true);
    }
  };

  return (
    <>
      <Tabs defaultValue="emoji" className="w-full">
        <TabsList className="grid w-full grid-cols-3 mb-2">
          <TabsTrigger value="emoji" className="text-xs sm:text-sm">
            <Smile className="h-4 w-4 mr-1" />
            Emojis
          </TabsTrigger>
          <TabsTrigger value="gif" className="text-xs sm:text-sm">
            <ImageIcon className="h-4 w-4 mr-1" />
            GIFs
          </TabsTrigger>
          <TabsTrigger value="premium" className="text-xs sm:text-sm">
            <Sparkles className="h-4 w-4 mr-1" />
            Premium
          </TabsTrigger>
        </TabsList>

        <TabsContent value="emoji" className="mt-0">
          <div className="bg-white/95 rounded-xl">
            {data && (
              <Picker
                data={data}
                onEmojiSelect={(emoji: any) => {
                  onEmojiSelect(emoji);
                  onClose();
                }}
                theme="light"
                autoFocus
                navPosition="top"
                previewPosition="none"
                searchPosition="sticky"
              />
            )}
          </div>
        </TabsContent>

        <TabsContent value="gif" className="mt-0">
          <div className="w-full p-2 bg-white/95 rounded-xl">
            <form onSubmit={handleSearch} className="flex gap-2 mb-3">
              <Input
                value={search}
                onChange={e => setSearch(e.target.value)}
                placeholder="Buscar GIF..."
                className="flex-1"
              />
              <Button type="submit" size="sm" className="px-4">
                Buscar
              </Button>
            </form>
            {loading && (
              <div className="flex justify-center items-center py-8">
                <Loader2 className="animate-spin h-8 w-8 text-primary" />
              </div>
            )}
            <div className="grid grid-cols-2 gap-2 max-h-[300px] overflow-y-auto">
              {gifs.map((gif, idx) => (
                <img
                  key={idx}
                  src={gif}
                  alt="GIF"
                  className="w-full h-32 object-cover rounded-lg cursor-pointer hover:ring-2 hover:ring-primary transition-all"
                  onClick={() => { 
                    onGifSelect(gif); 
                    onClose(); 
                  }}
                />
              ))}
            </div>
            {!loading && gifs.length === 0 && search && (
              <p className="text-center text-gray-500 py-8">Nenhum GIF encontrado</p>
            )}
            {!search && (
              <p className="text-center text-gray-400 py-8 text-sm">
                Digite algo para buscar GIFs
              </p>
            )}
          </div>
        </TabsContent>

        <TabsContent value="premium" className="mt-0">
          <div className="w-full p-4 bg-gradient-to-br from-purple-50 to-pink-50 rounded-xl">
            <div className="flex items-center justify-center gap-2 mb-4">
              <Sparkles className="h-5 w-5 text-purple-600" />
              <h3 className="font-semibold text-purple-900">Emoticons Premium</h3>
              {!hasPremiumAccess && (
                <Badge variant="secondary" className="bg-yellow-400 text-yellow-900">
                  R$ 5 / 45 dias
                </Badge>
              )}
            </div>
            
            <div className="grid grid-cols-2 gap-3 max-h-[300px] overflow-y-auto">
              {PREMIUM_EMOTICONS.map((emoticon) => (
                <div
                  key={emoticon.id}
                  onClick={() => handlePremiumEmoticonClick(emoticon)}
                  className="relative group cursor-pointer bg-white rounded-xl p-3 hover:shadow-lg transition-all border-2 border-purple-200 hover:border-purple-400"
                >
                  <div className="aspect-square bg-gradient-to-br from-purple-100 to-pink-100 rounded-lg overflow-hidden mb-2 flex items-center justify-center">
                    <img 
                      src={emoticon.url} 
                      alt={emoticon.name}
                      className="w-full h-full object-cover"
                    />
                  </div>
                  <p className="text-xs font-medium text-center text-gray-700 truncate">
                    {emoticon.name}
                  </p>
                  <div className="text-center text-2xl mt-1">
                    {emoticon.preview}
                  </div>
                  {!hasPremiumAccess && (
                    <div className="absolute inset-0 bg-black/40 rounded-xl opacity-0 group-hover:opacity-100 transition-opacity flex items-center justify-center">
                      <Sparkles className="h-8 w-8 text-yellow-300" />
                    </div>
                  )}
                </div>
              ))}
            </div>

            {!hasPremiumAccess && (
              <p className="text-xs text-center text-purple-700 mt-4">
                Clique em qualquer emoticon para desbloquear o acesso premium
              </p>
            )}
          </div>
        </TabsContent>
      </Tabs>

      {/* Dialog de pagamento premium */}
      <Dialog open={showPremiumDialog} onOpenChange={setShowPremiumDialog}>
        <DialogContent className="sm:max-w-md">
          <DialogHeader>
            <DialogTitle className="flex items-center gap-2">
              <Sparkles className="h-5 w-5 text-purple-600" />
              Emoticons Premium
            </DialogTitle>
            <DialogDescription className="space-y-3 pt-4">
              <div className="bg-gradient-to-r from-purple-100 to-pink-100 rounded-lg p-4">
                <p className="text-center text-lg font-semibold text-purple-900 mb-2">
                  R$ 5,00 por 45 dias
                </p>
                <p className="text-center text-sm text-purple-700">
                  Acesso ilimitado a todos os emoticons premium
                </p>
              </div>

              {selectedEmoticon && (
                <div className="flex flex-col items-center gap-3 py-4">
                  <div className="w-32 h-32 bg-gradient-to-br from-purple-100 to-pink-100 rounded-xl overflow-hidden">
                    <img 
                      src={selectedEmoticon.url} 
                      alt={selectedEmoticon.name}
                      className="w-full h-full object-cover"
                    />
                  </div>
                  <p className="font-medium text-gray-900">{selectedEmoticon.name}</p>
                </div>
              )}

              <div className="space-y-2 text-sm text-gray-600">
                <p>✨ 5 emoticons exclusivos e animados</p>
                <p>💝 Surpreenda seu parceiro com mensagens especiais</p>
                <p>🔥 Expresse emoções de forma única</p>
                <p>⚡ Renovação automática após 45 dias</p>
              </div>

              <div className="flex gap-2 pt-2">
                <Button
                  variant="outline"
                  className="flex-1"
                  onClick={() => setShowPremiumDialog(false)}
                >
                  Agora não
                </Button>
                <Button
                  className="flex-1 bg-gradient-to-r from-purple-600 to-pink-600 hover:from-purple-700 hover:to-pink-700"
                  onClick={() => {
                    // TODO: Implementar integração com sistema de pagamento
                    setShowPremiumDialog(false);
                    onClose();
                  }}
                >
                  <Sparkles className="h-4 w-4 mr-2" />
                  Assinar Premium
                </Button>
              </div>
            </DialogDescription>
          </DialogHeader>
        </DialogContent>
      </Dialog>
    </>
  );
}
