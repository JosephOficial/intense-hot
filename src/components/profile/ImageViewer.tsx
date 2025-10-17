import { X, ChevronLeft, ChevronRight } from "lucide-react";
import { useEffect } from "react";
import { Dialog, DialogContent } from "@/components/ui/dialog";

interface ImageViewerProps {
  images: string[];
  currentIndex: number;
  open: boolean;
  onClose: () => void;
  onNext: () => void;
  onPrevious: () => void;
}

export function ImageViewer({ images, currentIndex, open, onClose, onNext, onPrevious }: ImageViewerProps) {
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
    <Dialog open={open} onOpenChange={onClose}>
      <DialogContent className="max-w-[100vw] w-full h-full max-h-[100vh] p-0 border-0 bg-black">
        {/* Botão Fechar */}
        <button
          onClick={onClose}
          className="absolute top-4 right-4 md:top-6 md:right-6 z-50 h-10 w-10 md:h-12 md:w-12 bg-black/60 hover:bg-black/80 rounded-full text-white transition-all flex items-center justify-center"
          aria-label="Fechar"
        >
          <X className="h-6 w-6" />
        </button>

        {/* Container da Imagem */}
        <div className="relative w-full h-full flex items-center justify-center p-4 md:p-6">
          <img
            src={images[currentIndex]}
            alt={`Foto ${currentIndex + 1}`}
            className="max-w-full max-h-full w-auto h-auto object-contain rounded-lg"
            style={{ 
              maxHeight: 'calc(100vh - 120px)', 
              maxWidth: 'calc(100vw - 32px)' 
            }}
          />
        </div>

        {/* Seta Esquerda */}
        {currentIndex > 0 && (
          <button
            onClick={(e) => {
              e.stopPropagation();
              onPrevious();
            }}
            className="absolute left-2 md:left-6 top-1/2 -translate-y-1/2 z-50 h-12 w-12 md:h-14 md:w-14 bg-black/50 hover:bg-black/70 rounded-full text-primary transition-all flex items-center justify-center"
            aria-label="Foto anterior"
          >
            <ChevronLeft className="h-7 w-7 md:h-9 md:w-9" />
          </button>
        )}

        {/* Seta Direita */}
        {currentIndex < images.length - 1 && (
          <button
            onClick={(e) => {
              e.stopPropagation();
              onNext();
            }}
            className="absolute right-2 md:right-6 top-1/2 -translate-y-1/2 z-50 h-12 w-12 md:h-14 md:w-14 bg-black/50 hover:bg-black/70 rounded-full text-primary transition-all flex items-center justify-center"
            aria-label="Próxima foto"
          >
            <ChevronRight className="h-7 w-7 md:h-9 md:w-9" />
          </button>
        )}

        {/* Contador de fotos */}
        <div className="absolute bottom-4 md:bottom-6 left-1/2 -translate-x-1/2 z-50 text-white text-sm md:text-base bg-black/70 backdrop-blur-sm px-4 py-2 md:px-5 md:py-2.5 rounded-full font-medium">
          {currentIndex + 1} / {images.length}
        </div>
      </DialogContent>
    </Dialog>
  );
}
