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
      className="fixed inset-0 bg-black/95 z-50 flex items-center justify-center"
      onClick={onClose}
    >
      {/* Botão Fechar */}
      <Button
        onClick={onClose}
        variant="ghost"
        size="icon"
        className="absolute top-4 right-4 text-white hover:bg-white/10 z-50"
      >
        <X className="h-6 w-6" />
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
          className="absolute left-4 text-white hover:bg-white/10 z-50"
        >
          <ChevronLeft className="h-8 w-8" />
        </Button>
      )}

      {/* Imagem */}
      <div 
        className="max-w-[90vw] max-h-[90vh] flex items-center justify-center"
        onClick={(e) => e.stopPropagation()}
      >
        <img
          src={images[currentIndex]}
          alt={`Foto ${currentIndex + 1}`}
          className="max-w-full max-h-[90vh] object-contain"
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
          className="absolute right-4 text-white hover:bg-white/10 z-50"
        >
          <ChevronRight className="h-8 w-8" />
        </Button>
      )}

      {/* Contador de fotos */}
      <div className="absolute bottom-4 left-1/2 -translate-x-1/2 text-white text-sm bg-black/50 px-4 py-2 rounded-full">
        {currentIndex + 1} / {images.length}
      </div>
    </div>
  );
}
