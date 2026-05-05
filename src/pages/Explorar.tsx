import { useState, useEffect, useRef } from "react";
import { Header } from "@/components/Header";
import { BottomNav } from "@/components/BottomNav";
import { ScrollArea } from "@/components/ui/scroll-area";
import { Checkbox } from "@/components/ui/checkbox";
import { supabase } from "@/integrations/supabase/client";
import { useToast } from "@/hooks/use-toast";
import { Play, ChevronLeft, ChevronRight } from "lucide-react";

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
  const [selectedVideoIndex, setSelectedVideoIndex] = useState<number | null>(null);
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

  const videoRef = useRef<HTMLVideoElement>(null);
  const [showCloseButton, setShowCloseButton] = useState(false);
  const [hideForWeek, setHideForWeek] = useState(false);

  const shouldShowVideo = (videoId: string) => {
    const weekUntil = localStorage.getItem(`explorar-video-week-${videoId}`);
    if (weekUntil && Date.now() < parseInt(weekUntil)) return false;
    return true;
  };

  const handleVideoClick = (index: number) => {
    const v = videos[index];
    if (!shouldShowVideo(v.id)) {
      toast({ title: "Vídeo oculto", description: "Você optou por não ver este vídeo por 1 semana." });
      return;
    }
    setShowCloseButton(false);
    setHideForWeek(false);
    setSelectedVideoIndex(index);
  };

  const closeVideo = () => {
    if (selectedVideoIndex !== null && hideForWeek) {
      const id = videos[selectedVideoIndex].id;
      localStorage.setItem(`explorar-video-week-${id}`, (Date.now() + 7 * 24 * 60 * 60 * 1000).toString());
    }
    setSelectedVideoIndex(null);
  };

  const handleTimeUpdate = () => {
    const v = videoRef.current;
    if (!v || !v.duration || isNaN(v.duration)) return;
    setShowCloseButton(v.duration - v.currentTime <= 3);
  };

  const goToNextVideo = () => {
    if (selectedVideoIndex !== null) {
      setShowCloseButton(false);
      setHideForWeek(false);
      setSelectedVideoIndex((selectedVideoIndex + 1) % videos.length);
    }
  };

  const goToPreviousVideo = () => {
    if (selectedVideoIndex !== null) {
      setShowCloseButton(false);
      setHideForWeek(false);
      setSelectedVideoIndex((selectedVideoIndex - 1 + videos.length) % videos.length);
    }
  };

  // Suporte a teclas do teclado
  useEffect(() => {
    const handleKeyDown = (e: KeyboardEvent) => {
      if (selectedVideoIndex === null) return;

      switch (e.key) {
        case 'Escape':
          closeVideo();
          break;
        case 'ArrowRight':
          goToNextVideo();
          break;
        case 'ArrowLeft':
          goToPreviousVideo();
          break;
      }
    };

    window.addEventListener('keydown', handleKeyDown);
    return () => window.removeEventListener('keydown', handleKeyDown);
  }, [selectedVideoIndex]);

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
            {videos.map((video, index) => (
              <div
                key={video.id}
                onClick={() => handleVideoClick(index)}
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

      {selectedVideoIndex !== null && (
        <div className="fixed inset-0 bg-black z-[100] flex flex-col">
          {/* Vídeo TikTok-style fullscreen */}
          <video
            ref={videoRef}
            src={videos[selectedVideoIndex].video_url}
            className="absolute inset-0 w-full h-full object-cover"
            autoPlay
            playsInline
            controls={false}
            onTimeUpdate={handleTimeUpdate}
            key={videos[selectedVideoIndex].id}
          />

          {/* Setas de navegação */}
          <button
            onClick={goToPreviousVideo}
            className="absolute left-2 top-1/2 -translate-y-1/2 z-10 bg-black/40 hover:bg-black/60 rounded-full p-2 text-white"
            aria-label="Vídeo anterior"
          >
            <ChevronLeft className="w-6 h-6" />
          </button>
          <button
            onClick={goToNextVideo}
            className="absolute right-2 top-1/2 -translate-y-1/2 z-10 bg-black/40 hover:bg-black/60 rounded-full p-2 text-white"
            aria-label="Próximo vídeo"
          >
            <ChevronRight className="w-6 h-6" />
          </button>

          {/* Indicador */}
          <div className="absolute top-4 left-1/2 -translate-x-1/2 bg-black/60 text-white px-3 py-1 rounded-full text-xs z-10">
            {selectedVideoIndex + 1} / {videos.length}
          </div>

          {/* Footer: opção 1 semana + botão FECHAR (últimos 3s) */}
          <div className="absolute bottom-0 left-0 right-0 p-6 pb-10 bg-gradient-to-t from-black/80 to-transparent flex flex-col items-center gap-4 z-10">
            <label className="flex items-center gap-2 text-white text-sm bg-black/40 px-3 py-2 rounded-full backdrop-blur-md">
              <Checkbox
                checked={hideForWeek}
                onCheckedChange={(c) => setHideForWeek(c as boolean)}
                className="border-white/60 data-[state=checked]:bg-primary"
              />
              Não mostrar por 1 semana
            </label>

            {showCloseButton && (
              <button
                onClick={closeVideo}
                className="w-full max-w-xs animate-fade-in bg-primary hover:bg-primary/90 text-primary-foreground font-bold py-4 rounded-full text-lg shadow-2xl"
              >
                FECHAR
              </button>
            )}
          </div>
        </div>
      )}

      <BottomNav />
    </div>
  );
};

export default Explorar;
