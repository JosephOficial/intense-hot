import { useState, useEffect } from "react";
import { Header } from "@/components/Header";
import { BottomNav } from "@/components/BottomNav";
import { ScrollArea } from "@/components/ui/scroll-area";
import { supabase } from "@/integrations/supabase/client";
import { useToast } from "@/hooks/use-toast";
import { Play } from "lucide-react";

interface Video {
  id: string;
  video_url: string;
  thumbnail_url: string | null;
  title: string | null;
  views: number;
  created_at: string;
}

const Explorar = () => {
  const [videos, setVideos] = useState<Video[]>([
    {
      id: '1',
      video_url: 'https://storage.googleapis.com/gtv-videos-bucket/sample/BigBuckBunny.mp4',
      thumbnail_url: 'https://images.unsplash.com/photo-1574269909862-7e1d70bb8078',
      title: 'Vídeo 1',
      views: 1250,
      created_at: new Date().toISOString()
    },
    {
      id: '2',
      video_url: 'https://storage.googleapis.com/gtv-videos-bucket/sample/ElephantsDream.mp4',
      thumbnail_url: 'https://images.unsplash.com/photo-1516450360452-9312f5e86fc7',
      title: 'Vídeo 2',
      views: 980,
      created_at: new Date().toISOString()
    },
    {
      id: '3',
      video_url: 'https://storage.googleapis.com/gtv-videos-bucket/sample/ForBiggerBlazes.mp4',
      thumbnail_url: 'https://images.unsplash.com/photo-1581833971358-2c8b550f87b3',
      title: 'Vídeo 3',
      views: 2100,
      created_at: new Date().toISOString()
    },
    {
      id: '4',
      video_url: 'https://storage.googleapis.com/gtv-videos-bucket/sample/ForBiggerEscapes.mp4',
      thumbnail_url: 'https://images.unsplash.com/photo-1533174072545-7a4b6ad7a6c3',
      title: 'Vídeo 4',
      views: 1560,
      created_at: new Date().toISOString()
    },
    {
      id: '5',
      video_url: 'https://storage.googleapis.com/gtv-videos-bucket/sample/ForBiggerFun.mp4',
      thumbnail_url: 'https://images.unsplash.com/photo-1516589178581-6cd7833ae3b2',
      title: 'Vídeo 5',
      views: 890,
      created_at: new Date().toISOString()
    },
    {
      id: '6',
      video_url: 'https://storage.googleapis.com/gtv-videos-bucket/sample/ForBiggerJoyrides.mp4',
      thumbnail_url: 'https://images.unsplash.com/photo-1607748862156-7c548e7e98f4',
      title: 'Vídeo 6',
      views: 3200,
      created_at: new Date().toISOString()
    }
  ]);
  const [loading, setLoading] = useState(false);
  const [selectedVideo, setSelectedVideo] = useState<string | null>(null);
  const { toast } = useToast();

  // Usando vídeos de exemplo - comentado fetch do banco
  // useEffect(() => {
  //   fetchVideos();
  // }, []);

  // const fetchVideos = async () => {
  //   try {
  //     const { data, error } = await supabase
  //       .from('explorar')
  //       .select('*')
  //       .order('created_at', { ascending: false });

  //     if (error) throw error;
  //     setVideos(data || []);
  //   } catch (error) {
  //     console.error('Error fetching videos:', error);
  //     toast({
  //       title: "Erro",
  //       description: "Não foi possível carregar os vídeos.",
  //       variant: "destructive",
  //     });
  //   } finally {
  //     setLoading(false);
  //   }
  // };

  const handleVideoClick = (videoUrl: string) => {
    setSelectedVideo(videoUrl);
  };

  const closeVideo = () => {
    setSelectedVideo(null);
  };

  if (loading) {
    return (
      <div className="min-h-screen bg-dark pb-16">
        <Header title="Hot Vídeos" />
        <div className="flex items-center justify-center h-64">
          <div className="text-white">Carregando vídeos...</div>
        </div>
        <BottomNav />
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-dark pb-16">
      <Header title="Hot Vídeos" />
      <ScrollArea className="h-[calc(100vh-120px)]">
        <div className="p-4">
          <div className="grid grid-cols-3 gap-2">
            {videos.map((video) => (
              <div
                key={video.id}
                onClick={() => handleVideoClick(video.video_url)}
                className="relative aspect-[9/16] cursor-pointer group overflow-hidden rounded-lg"
              >
                <video
                  src={video.video_url}
                  className="w-full h-full object-cover"
                  preload="metadata"
                />
                <div className="absolute inset-0 bg-black/30 group-hover:bg-black/50 transition-colors flex items-center justify-center">
                  <Play className="w-8 h-8 text-white opacity-80 group-hover:opacity-100" />
                </div>
                {video.views > 0 && (
                  <div className="absolute bottom-2 left-2 text-white text-xs bg-black/60 px-2 py-1 rounded">
                    {video.views} views
                  </div>
                )}
              </div>
            ))}
          </div>
        </div>
      </ScrollArea>

      {selectedVideo && (
        <div
          className="fixed inset-0 bg-black z-50 flex items-center justify-center"
          onClick={closeVideo}
        >
          <video
            src={selectedVideo}
            className="w-full h-full object-contain"
            controls
            autoPlay
            onClick={(e) => e.stopPropagation()}
          />
        </div>
      )}

      <BottomNav />
    </div>
  );
};

export default Explorar;
