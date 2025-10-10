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
        className="absolute top-2 right-2 md:top-4 md:right-4 text-white hover:bg-black/50 z-50 h-10 w-10 md:h-12 md:w-12"
      >
        <X className="h-5 w-5 md:h-6 md:w-6" />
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
          className="absolute left-2 md:left-6 z-50 h-12 w-12 md:h-14 md:w-14 bg-black/30 hover:bg-black/50 backdrop-blur-sm rounded-full transition-all"
        >
          <ChevronLeft className="h-8 w-8 md:h-10 md:w-10 text-primary" />
        </Button>
      )}

      {/* Imagem */}
      <div 
        className="w-full h-full flex items-center justify-center p-2 md:p-4"
        onClick={(e) => e.stopPropagation()}
      >
        <img
          src={images[currentIndex]}
          alt={`Foto ${currentIndex + 1}`}
          className="max-w-full max-h-full w-auto h-auto object-contain"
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
          className="absolute right-2 md:right-6 z-50 h-12 w-12 md:h-14 md:w-14 bg-black/30 hover:bg-black/50 backdrop-blur-sm rounded-full transition-all"
        >
          <ChevronRight className="h-8 w-8 md:h-10 md:w-10 text-primary" />
        </Button>
      )}

      {/* Contador de fotos */}
      <div className="absolute bottom-4 md:bottom-6 left-1/2 -translate-x-1/2 text-white text-xs md:text-sm bg-black/60 backdrop-blur-sm px-3 py-1.5 md:px-4 md:py-2 rounded-full">
        {currentIndex + 1} / {images.length}
      </div>
    </div>
  );
}
