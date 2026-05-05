import { useState, useEffect, useRef } from "react";
import { Header } from "@/components/Header";
import { BottomNav } from "@/components/BottomNav";
import { ScrollArea } from "@/components/ui/scroll-area";
import { useToast } from "@/hooks/use-toast";
import { Play, ChevronLeft, ChevronRight, X } from "lucide-react";

interface Video {
  id: string;
  video_url: string;
  thumbnail_url: string | null;
  title: string | null;
  views: number;
  created_at: string;
}

const Explorar = () => {
  const [videos] = useState<Video[]>([
    { id: '1', video_url: 'https://storage.googleapis.com/gtv-videos-bucket/sample/BigBuckBunny.mp4', thumbnail_url: null, title: 'Vídeo 1', views: 1250, created_at: new Date().toISOString() },
    { id: '2', video_url: 'https://storage.googleapis.com/gtv-videos-bucket/sample/ElephantsDream.mp4', thumbnail_url: null, title: 'Vídeo 2', views: 980, created_at: new Date().toISOString() },
    { id: '3', video_url: 'https://storage.googleapis.com/gtv-videos-bucket/sample/ForBiggerBlazes.mp4', thumbnail_url: null, title: 'Vídeo 3', views: 2100, created_at: new Date().toISOString() },
    { id: '4', video_url: 'https://storage.googleapis.com/gtv-videos-bucket/sample/ForBiggerEscapes.mp4', thumbnail_url: null, title: 'Vídeo 4', views: 1560, created_at: new Date().toISOString() },
    { id: '5', video_url: 'https://storage.googleapis.com/gtv-videos-bucket/sample/ForBiggerFun.mp4', thumbnail_url: null, title: 'Vídeo 5', views: 890, created_at: new Date().toISOString() },
    { id: '6', video_url: 'https://storage.googleapis.com/gtv-videos-bucket/sample/ForBiggerJoyrides.mp4', thumbnail_url: null, title: 'Vídeo 6', views: 3200, created_at: new Date().toISOString() },
  ]);
  const [selectedVideoIndex, setSelectedVideoIndex] = useState<number | null>(null);
  const videoRef = useRef<HTMLVideoElement>(null);

  const goToNextVideo = () => selectedVideoIndex !== null && setSelectedVideoIndex((selectedVideoIndex + 1) % videos.length);
  const goToPreviousVideo = () => selectedVideoIndex !== null && setSelectedVideoIndex((selectedVideoIndex - 1 + videos.length) % videos.length);
  const closeVideo = () => setSelectedVideoIndex(null);

  useEffect(() => {
    const handleKeyDown = (e: KeyboardEvent) => {
      if (selectedVideoIndex === null) return;
      if (e.key === 'Escape') closeVideo();
      if (e.key === 'ArrowRight') goToNextVideo();
      if (e.key === 'ArrowLeft') goToPreviousVideo();
    };
    window.addEventListener('keydown', handleKeyDown);
    return () => window.removeEventListener('keydown', handleKeyDown);
  }, [selectedVideoIndex]);

  return (
    <div className="min-h-screen bg-dark pb-16">
      <Header title="Hot Vídeos" />
      <ScrollArea className="h-[calc(100vh-120px)]">
        <div className="p-4">
          <div className="grid grid-cols-3 gap-2">
            {videos.map((video, index) => (
              <div
                key={video.id}
                onClick={() => setSelectedVideoIndex(index)}
                className="relative aspect-[9/16] cursor-pointer group overflow-hidden rounded-lg"
              >
                <video src={video.video_url} className="w-full h-full object-cover" preload="metadata" />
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
        <div className="fixed inset-0 bg-black z-[100] flex items-center justify-center">
          <video
            ref={videoRef}
            src={videos[selectedVideoIndex].video_url}
            className="w-full h-full object-contain"
            autoPlay
            playsInline
            controls
            key={videos[selectedVideoIndex].id}
          />
          <button onClick={closeVideo} className="absolute top-4 right-4 z-10 bg-black/60 hover:bg-black/80 rounded-full p-2 text-white">
            <X className="w-6 h-6" />
          </button>
          <button onClick={goToPreviousVideo} className="absolute left-2 top-1/2 -translate-y-1/2 z-10 bg-black/40 hover:bg-black/60 rounded-full p-2 text-white">
            <ChevronLeft className="w-6 h-6" />
          </button>
          <button onClick={goToNextVideo} className="absolute right-2 top-1/2 -translate-y-1/2 z-10 bg-black/40 hover:bg-black/60 rounded-full p-2 text-white">
            <ChevronRight className="w-6 h-6" />
          </button>
        </div>
      )}

      <BottomNav />
    </div>
  );
};

export default Explorar;
