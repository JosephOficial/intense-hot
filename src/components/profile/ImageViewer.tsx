import { X, ChevronLeft, ChevronRight } from "lucide-react";
import { Button } from "@/components/ui/button";
import { useEffect } from "react";

interface ImageViewerProps {
  images: string[];
  currentIndex: number;
  onClose: () => void;
  onNext: () => void;
  onPrevious: () => void;
}

export function ImageViewer({ images, currentIndex, onClose, onNext, onPrevious }: ImageViewerProps) {
  // Suporte para navegação por teclado
  useEffect(() => {
    const handleKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape') onClose();
      if (e.key === 'ArrowRight') onNext();
      if (e.key === 'ArrowLeft') onPrevious();
    };

    window.addEventListener('keydown', handleKeyDown);
    return () => window.removeEventListener('keydown', handleKeyDown);
  }, [onClose, onNext, onPrevious]);
  return (
    <div 
      className="fixed inset-0 w-screen h-screen bg-black z-50 flex items-center justify-center"
      onClick={onClose}
    >
      {/* Botão Fechar */}
      <Button
        onClick={onClose}
        variant="ghost"
        size="icon"
        className="absolute top-3 right-3 md:top-6 md:right-6 text-white hover:bg-black/70 z-50 h-11 w-11 md:h-12 md:w-12 transition-colors"
      >
        <X className="h-6 w-6 md:h-7 md:w-7" />
      </Button>

      {/* Seta Esquerda */}
      {currentIndex > 0 && (
        <Button
          onClick={(e) => {
            e.stopPropagation();
            onPrevious();
          }}
          variant="ghost"
          size="icon"
          className="absolute left-3 md:left-8 top-1/2 -translate-y-1/2 z-50 h-14 w-14 md:h-16 md:w-16 bg-black/40 hover:bg-black/60 backdrop-blur-sm rounded-full transition-all shadow-xl"
        >
          <ChevronLeft className="h-9 w-9 md:h-11 md:w-11 text-primary drop-shadow-lg" />
        </Button>
      )}

      {/* Imagem */}
      <div 
        className="fixed inset-0 flex items-center justify-center px-4 py-24 md:px-24 md:py-24"
        onClick={(e) => e.stopPropagation()}
      >
        <img
          src={images[currentIndex]}
          alt={`Foto ${currentIndex + 1}`}
          className="max-w-full max-h-full w-auto h-auto object-contain rounded-lg shadow-2xl"
          style={{ maxHeight: 'calc(100vh - 192px)', maxWidth: 'calc(100vw - 96px)' }}
        />
      </div>

      {/* Seta Direita */}
      {currentIndex < images.length - 1 && (
        <Button
          onClick={(e) => {
            e.stopPropagation();
            onNext();
          }}
          variant="ghost"
          size="icon"
          className="absolute right-3 md:right-8 top-1/2 -translate-y-1/2 z-50 h-14 w-14 md:h-16 md:w-16 bg-black/40 hover:bg-black/60 backdrop-blur-sm rounded-full transition-all shadow-xl"
        >
          <ChevronRight className="h-9 w-9 md:h-11 md:w-11 text-primary drop-shadow-lg" />
        </Button>
      )}

      {/* Contador de fotos */}
      <div className="absolute bottom-6 md:bottom-8 left-1/2 -translate-x-1/2 text-white text-sm md:text-base bg-black/70 backdrop-blur-md px-5 py-2 md:px-6 md:py-2.5 rounded-full shadow-lg font-medium z-50">
        {currentIndex + 1} / {images.length}
      </div>
    </div>
  );
}
