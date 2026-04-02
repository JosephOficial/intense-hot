import { useState } from "react";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { Input } from "@/components/ui/input";
import { Loader2, Sparkles, Image as ImageIcon, Smile, Sticker, Zap } from "lucide-react";
import data from '@emoji-mart/data';
import Picker from '@emoji-mart/react';
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { MSNEmoticonPicker, MSNEmoticon } from "./MSNEmoticons";
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog";
import { UserStickersTab } from "./UserStickersTab";
import intenseHeart from "@/assets/stickers/premium/intense-heart.webp";
import bomDia from "@/assets/stickers/premium/bom-dia.webp";
import tentacao from "@/assets/stickers/premium/tentacao.webp";
import invadirPv from "@/assets/stickers/premium/invadir-pv.webp";
import interrogacao from "@/assets/stickers/premium/interrogacao.webp";
import intenseLogo from "@/assets/stickers/premium/intense-logo-fire.webp";
import intenseSimple from "@/assets/stickers/premium/intense-logo-simple.webp";
import intenseDark from "@/assets/stickers/premium/intense-dark-bg.webp";
import pegaFogo from "@/assets/stickers/premium/pega-fogo.webp";

interface EmojiGifPremiumPickerProps {
  onEmojiSelect: (emoji: any) => void;
  onGifSelect: (url: string) => void;
  onPremiumEmoticonSelect: (emoticon: PremiumEmoticon) => void;
  onCustomStickerSelect: (url: string) => void;
  onMSNEmoticonSelect?: (emoticon: MSNEmoticon) => void;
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

// 9 figurinhas premium exclusivas do Intense Hot
export const PREMIUM_EMOTICONS: PremiumEmoticon[] = [
  {
    id: "intense-heart",
    name: "Intense Heart",
    url: intenseHeart,
    preview: "❤️"
  },
  {
    id: "bom-dia",
    name: "Bom Dia",
    url: bomDia,
    preview: "🔥"
  },
  {
    id: "tentacao",
    name: "Tentação!",
    url: tentacao,
    preview: "💋"
  },
  {
    id: "invadir-pv",
    name: "Invadir PV É BAN",
    url: invadirPv,
    preview: "🌶️"
  },
  {
    id: "interrogacao",
    name: "Intense Hot?",
    url: interrogacao,
    preview: "❓"
  },
  {
    id: "intense-logo-fire",
    name: "Logo Fogo",
    url: intenseLogo,
    preview: "🔥"
  },
  {
    id: "intense-simple",
    name: "Logo Simples",
    url: intenseSimple,
    preview: "❤️"
  },
  {
    id: "intense-dark",
    name: "Logo Dark",
    url: intenseDark,
    preview: "🔥"
  },
  {
    id: "pega-fogo",
    name: "PEGA FOGO",
    url: pegaFogo,
    preview: "🔥"
  }
];

export function EmojiGifPremiumPicker({ 
  onEmojiSelect, 
  onGifSelect, 
  onPremiumEmoticonSelect,
  onCustomStickerSelect,
  onMSNEmoticonSelect,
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
        <TabsList className="grid w-full grid-cols-5 mb-2">
          <TabsTrigger value="emoji" className="text-xs sm:text-sm">
            <Smile className="h-4 w-4 mr-1" />
            Emojis
          </TabsTrigger>
          <TabsTrigger value="msn" className="text-xs sm:text-sm">
            <Zap className="h-4 w-4 mr-1" />
            MSN
          </TabsTrigger>
          <TabsTrigger value="gif" className="text-xs sm:text-sm">
            <ImageIcon className="h-4 w-4 mr-1" />
            GIFs
          </TabsTrigger>
          <TabsTrigger value="premium" className="text-xs sm:text-sm">
            <Sparkles className="h-4 w-4 mr-1" />
            Premium
          </TabsTrigger>
          <TabsTrigger value="custom" className="text-xs sm:text-sm">
            <Sticker className="h-4 w-4 mr-1" />
            Minhas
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

        <TabsContent value="msn" className="mt-0">
          <MSNEmoticonPicker
            onSelect={(emoticon) => {
              if (onMSNEmoticonSelect) {
                onMSNEmoticonSelect(emoticon);
              }
              onClose();
            }}
          />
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
            
            <div className="grid grid-cols-3 gap-3 max-h-[300px] overflow-y-auto">
              {PREMIUM_EMOTICONS.map((emoticon) => (
                <div
                  key={emoticon.id}
                  onClick={() => handlePremiumEmoticonClick(emoticon)}
                  className="relative group cursor-pointer bg-white rounded-xl p-2 hover:shadow-lg transition-all border-2 border-purple-200 hover:border-purple-400"
                >
                  <div className="aspect-square bg-gradient-to-br from-purple-100 to-pink-100 rounded-lg overflow-hidden flex items-center justify-center">
                    <img 
                      src={emoticon.url} 
                      alt={emoticon.name}
                      className="w-full h-full object-contain p-1"
                    />
                  </div>
                  <p className="text-[10px] font-medium text-center text-gray-700 truncate mt-1">
                    {emoticon.name}
                  </p>
                  {!hasPremiumAccess && (
                    <div className="absolute inset-0 bg-black/40 rounded-xl opacity-0 group-hover:opacity-100 transition-opacity flex items-center justify-center">
                      <Sparkles className="h-6 w-6 text-yellow-300" />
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

        <TabsContent value="custom" className="mt-0">
          <UserStickersTab
            onStickerSelect={onCustomStickerSelect}
            onClose={onClose}
          />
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
                <p>✨ 9 figurinhas exclusivas do Intense Hot</p>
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
