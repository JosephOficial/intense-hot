import { memo, useMemo } from "react";
import { Carousel, CarouselContent, CarouselItem, CarouselNext, CarouselPrevious } from "@/components/ui/carousel";
import Autoplay from "embla-carousel-autoplay";
import { OptimizedImage } from "@/components/optimized/OptimizedImage";

interface CarouselSlide {
  id: string;
  src: string;
  alt: string;
}

interface AutoCarouselProps {
  slides: CarouselSlide[];
  height?: string;
  autoplayDelay?: number;
}

export const AutoCarousel = memo(function AutoCarousel({ 
  slides, 
  height = "h-[256px]",
  autoplayDelay = 4000 
}: AutoCarouselProps) {
  // Memoize autoplay plugin to prevent recreation
  const autoplayPlugin = useMemo(() => 
    Autoplay({ delay: autoplayDelay, stopOnInteraction: true }), 
    [autoplayDelay]
  );

  if (slides.length === 0) return null;

  return (
    <Carousel 
      className="h-full w-full"
      plugins={[autoplayPlugin]}
      opts={{
        align: "start",
        loop: true,
      }}
    >
      <CarouselContent>
        {slides.map((slide) => (
          <CarouselItem key={slide.id}>
            <div className={`relative ${height} w-full overflow-hidden`}>
              <OptimizedImage 
                src={slide.src} 
                alt={slide.alt}
                className="h-full w-full object-cover object-center"
                width={412}
                height={256}
                quality={85}
              />
            </div>
          </CarouselItem>
        ))}
      </CarouselContent>
      <CarouselPrevious className="left-2" />
      <CarouselNext className="right-2" />
    </Carousel>
  );
});