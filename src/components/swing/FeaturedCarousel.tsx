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
export function FeaturedCarousel({
  items
}: FeaturedCarouselProps) {
  const [currentIndex, setCurrentIndex] = useState(0);
  const [isAutoPlaying, setIsAutoPlaying] = useState(true);
  const autoPlayRef = useRef<ReturnType<typeof setTimeout> | null>(null);

  // Reset autoplay when items change
  useEffect(() => {
    startAutoPlay();
    return () => stopAutoPlay();
  }, [items]);
  const startAutoPlay = () => {
    stopAutoPlay();
    setIsAutoPlaying(true);
    autoPlayRef.current = setInterval(() => {
      setCurrentIndex(prevIndex => (prevIndex + 1) % items.length);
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
    setCurrentIndex(prevIndex => (prevIndex + 1) % items.length);
  };
  const goToPrev = () => {
    stopAutoPlay();
    setCurrentIndex(prevIndex => (prevIndex - 1 + items.length) % items.length);
  };
  const goToSlide = (index: number) => {
    stopAutoPlay();
    setCurrentIndex(index);
  };
  if (items.length === 0) return null;
  return;
}