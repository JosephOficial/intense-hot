import { Avatar, AvatarFallback, AvatarImage } from "@/components/ui/avatar";
import { Button } from "@/components/ui/button";
import { ChevronLeft, Image, MoreVertical } from "lucide-react";
import { useNavigate } from "react-router-dom";
import { ChatSettings } from "./ChatSettings";
import { supabase } from "@/integrations/supabase/client";
import {
  Sheet,
  SheetContent,
  SheetTrigger,
} from "@/components/ui/sheet";
import { useToast } from "../ui/use-toast";

interface ChatHeaderProps {
  groupName: string;
  onlineUsers: Set<string>;
  messageCount: number;
  onClearMessages: () => void;
  avatarUrl?: string | null;
  userStatus?: { isTyping?: boolean; isRecording?: boolean };
  onlineProfiles?: Array<{
    id: string;
    avatar_url?: string | null;
    full_name: string;
  }>;
  onBackgroundChange?: (url: string) => void;
  backgroundImage?: string;
}

export function ChatHeader({ 
  groupName, 
  onlineUsers,
  userStatus,
  avatarUrl,
  onlineProfiles = [],
  onBackgroundChange,
  backgroundImage
}: ChatHeaderProps) {
  const navigate = useNavigate();
  const { toast } = useToast();
  
  // Default background image if none is provided
  const defaultBgImage = "https://images.unsplash.com/photo-1605810230434-7631ac76ec81";
  const currentBackgroundImage = backgroundImage || defaultBgImage;

  // Limit to 7 profiles
  const displayedProfiles = onlineProfiles.slice(0, 7);

  const handleImageSelect = async (event: React.ChangeEvent<HTMLInputElement>) => {
    const file = event.target.files?.[0];
    if (file && onBackgroundChange) {
      try {
        const fileExt = file.name.split('.').pop();
        const fileName = `${Math.random()}.${fileExt}`;
        const filePath = `chat-backgrounds/${fileName}`;

        const { error: uploadError, data } = await supabase.storage
          .from('chat-media')
          .upload(filePath, file);

        if (uploadError) throw uploadError;

        const { data: { publicUrl } } = supabase.storage
          .from('chat-media')
          .getPublicUrl(filePath);

        console.log("Uploaded image URL:", publicUrl);
        onBackgroundChange(publicUrl);
        
        toast({
          title: "Sucesso",
          description: "Imagem de fundo atualizada com sucesso!",
        });
      } catch (error) {
        console.error('Error uploading background:', error);
        toast({
          title: "Erro",
          description: "Falha ao atualizar imagem de fundo",
          variant: "destructive",
        });
      }
    }
  };

  return (
    <div className="relative fixed top-0 left-0 right-0 z-10 h-16">
      {/* Background Image */}
      <div 
        className="absolute inset-0 bg-cover bg-center"
        style={{ backgroundImage: `url(${currentBackgroundImage})` }}
      >
        {/* Overlay for better text readability */}
        <div className="absolute inset-0 bg-gradient-to-b from-black/70 to-black/70" />
      </div>

      {/* Header Content */}
      <div className="relative z-10 flex h-full items-center justify-between p-2">
        <div className="flex items-center space-x-3">
          <Button 
            variant="ghost" 
            size="icon"
            className="text-white hover:bg-white/20"
            onClick={() => navigate(-1)}
          >
            <ChevronLeft className="h-6 w-6" />
          </Button>

          <Avatar className="h-10 w-10 ring-2 ring-white/50" onClick={() => navigate(`/profile/${groupName}`)}>
            <AvatarImage src={avatarUrl || ''} />
            <AvatarFallback>{groupName[0]?.toUpperCase()}</AvatarFallback>
          </Avatar>
          
          <div className="flex flex-col">
            <h2 className="text-base font-semibold text-white">{groupName}</h2>
            <div className="flex items-center space-x-1">
              <div className="flex -space-x-2">
                {displayedProfiles.map((profile) => (
                  <Avatar 
                    key={profile.id} 
                    className="h-5 w-5 border border-dark hover:z-10 transition-all cursor-pointer"
                    onClick={() => navigate(`/profile/${profile.id}`)}
                  >
                    <AvatarImage src={profile.avatar_url || ''} />
                    <AvatarFallback>{profile.full_name[0]?.toUpperCase()}</AvatarFallback>
                  </Avatar>
                ))}
              </div>
              <span className="text-xs text-gray-200 ml-2">
                {onlineUsers.size} online
              </span>
            </div>
          </div>
        </div>

        <div className="flex items-center space-x-2">
          <Button
            variant="ghost"
            size="icon"
            className="text-white hover:bg-white/20"
            onClick={() => document.getElementById('bg-upload')?.click()}
          >
            <Image className="h-5 w-5" />
          </Button>
          <input
            id="bg-upload"
            type="file"
            accept="image/*"
            className="hidden"
            onChange={handleImageSelect}
          />
          <Sheet>
            <SheetTrigger asChild>
              <Button variant="ghost" size="icon" className="text-white hover:bg-white/20">
                <MoreVertical className="h-5 w-5" />
              </Button>
            </SheetTrigger>
            <SheetContent>
              <ChatSettings />
            </SheetContent>
          </Sheet>
        </div>
      </div>
    </div>
  );
}