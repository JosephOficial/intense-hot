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
import { useEffect, useState, useRef } from "react";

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
  groupId: string;
}

interface RecentMember {
  id: string;
  avatar_url: string | null;
  full_name: string;
  joined_at: string;
}

export function ChatHeader({ 
  groupName, 
  onlineUsers,
  userStatus,
  avatarUrl,
  onlineProfiles = [],
  onBackgroundChange,
  backgroundImage,
  groupId
}: ChatHeaderProps) {
  const navigate = useNavigate();
  const { toast } = useToast();
  const [recentMembers, setRecentMembers] = useState<RecentMember[]>([]);
  const channelRef = useRef<any>(null);
  
  // Default background image if none is provided
  const defaultBgImage = "https://images.unsplash.com/photo-1605810230434-7631ac76ec81";
  const currentBackgroundImage = backgroundImage || defaultBgImage;

  useEffect(() => {
    // Only create and subscribe to the channel once
    if (!channelRef.current) {
      channelRef.current = supabase.channel(`presence_${groupId}`);
      
      channelRef.current
        .on('presence', { event: 'sync' }, () => {
          const state = channelRef.current.presenceState();
          const presences = Object.values(state).flat();
          
          // Transform presence data into member format
          const members = presences.map((presence: any) => ({
            id: presence.user_id,
            avatar_url: presence.profile?.avatar_url,
            full_name: presence.profile?.full_name || 'Anonymous',
            joined_at: presence.online_at
          }));

          // Sort by joined_at timestamp and take the 7 most recent
          const sortedMembers = members
            .sort((a, b) => new Date(b.joined_at).getTime() - new Date(a.joined_at).getTime())
            .slice(0, 7);

          setRecentMembers(sortedMembers);
        })
        .subscribe();
    }

    // Cleanup function
    return () => {
      if (channelRef.current) {
        channelRef.current.unsubscribe();
        channelRef.current = null;
      }
    };
  }, [groupId]);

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
      <div 
        className="absolute inset-0 bg-cover bg-center"
        style={{ backgroundImage: `url(${currentBackgroundImage})` }}
      >
        <div className="absolute inset-0 bg-gradient-to-b from-black/70 to-black/70" />
      </div>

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

          <Avatar className="h-10 w-10 ring-2 ring-white/50">
            <AvatarImage src={avatarUrl || ''} />
            <AvatarFallback>{groupName[0]?.toUpperCase()}</AvatarFallback>
          </Avatar>
          
          <div className="flex flex-col">
            <h2 className="text-base font-semibold text-white">{groupName}</h2>
            <div className="flex items-center space-x-2">
              <div className="flex -space-x-2">
                {recentMembers.map((member) => (
                  <Avatar 
                    key={member.id} 
                    className="h-5 w-5 border border-dark hover:z-10 transition-all cursor-pointer"
                    onClick={() => navigate(`/profile/${member.id}`)}
                  >
                    <AvatarImage src={member.avatar_url || ''} />
                    <AvatarFallback>{member.full_name[0]?.toUpperCase()}</AvatarFallback>
                  </Avatar>
                ))}
              </div>
              <span className="text-xs text-gray-200">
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