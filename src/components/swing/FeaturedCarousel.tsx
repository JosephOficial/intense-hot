
import { useState, useEffect, useRef } from "react";
import { ChevronLeft, ChevronRight } from "lucide-react";
import { Button } from "@/components/ui/button";

interface CarouselItem {
  id: string;
  title: string;
  subtitle: string;
  description: string;
  imageUrl: string;
}

interface FeaturedCarouselProps {
  items: CarouselItem[];
}

export function FeaturedCarousel({ items }: FeaturedCarouselProps) {
  const [currentIndex, setCurrentIndex] = useState(0);
  const [isAutoPlaying, setIsAutoPlaying] = useState(true);
  const autoPlayRef = useRef<NodeJS.Timeout | null>(null);

  // Reset autoplay when items change
  useEffect(() => {
    startAutoPlay();
    return () => stopAutoPlay();
  }, [items]);

  const startAutoPlay = () => {
    stopAutoPlay();
    setIsAutoPlaying(true);
    autoPlayRef.current = setInterval(() => {
      setCurrentIndex((prevIndex) => (prevIndex + 1) % items.length);
    }, 5000);
  };

  const stopAutoPlay = () => {
    if (autoPlayRef.current) {
      clearInterval(autoPlayRef.current);
      autoPlayRef.current = null;
    }
    setIsAutoPlaying(false);
  };

  const goToNext = () => {
    stopAutoPlay();
    setCurrentIndex((prevIndex) => (prevIndex + 1) % items.length);
  };

  const goToPrev = () => {
    stopAutoPlay();
    setCurrentIndex((prevIndex) => (prevIndex - 1 + items.length) % items.length);
  };

  const goToSlide = (index: number) => {
    stopAutoPlay();
    setCurrentIndex(index);
  };

  if (items.length === 0) return null;

  return (
    <div className="relative w-full h-[350px] group">
      {/* Main Image */}
      <div className="relative w-full h-full overflow-hidden">
        {items.map((item, index) => (
          <div 
            key={item.id}
            className={`absolute inset-0 transition-opacity duration-500 ease-in-out ${
              index === currentIndex ? "opacity-100" : "opacity-0"
            }`}
          >
            <img 
              src={item.imageUrl} 
              alt={item.title}
              className="w-full h-full object-cover" 
            />
            <div className="absolute inset-0 bg-gradient-to-t from-black/80 via-black/50 to-transparent">
              <div className="absolute bottom-12 left-0 p-8 w-full">
                <div className="max-w-2xl">
                  <div className="text-white text-lg mb-2">Conheça <span className="text-primary font-bold">como funciona</span> uma</div>
                  <div className="text-primary font-bold text-lg mb-4">balada liberal.</div>
                  <Button className="bg-primary text-black hover:bg-primary-hover hidden md:inline-flex">
                    Saiba Mais
                  </Button>
                </div>
              </div>
            </div>
          </div>
        ))}
      </div>

      {/* Navigation Controls */}
      <div className="absolute inset-0 flex items-center justify-between px-4">
        <Button 
          variant="ghost" 
          size="icon" 
          className="bg-black/30 text-white rounded-full backdrop-blur-sm hover:bg-black/50"
          onClick={goToPrev}
        >
          <ChevronLeft className="h-6 w-6" />
        </Button>
        <Button 
          variant="ghost" 
          size="icon" 
          className="bg-black/30 text-white rounded-full backdrop-blur-sm hover:bg-black/50"
          onClick={goToNext}
        >
          <ChevronRight className="h-6 w-6" />
        </Button>
      </div>

      {/* Indicators */}
      <div className="absolute bottom-4 left-0 right-0 flex justify-center space-x-2">
        {items.map((_, index) => (
          <button
            key={index}
            className={`w-2 h-2 rounded-full ${
              currentIndex === index ? "bg-primary" : "bg-white/50"
            }`}
            onClick={() => goToSlide(index)}
          />
        ))}
      </div>
    </div>
  );
}
