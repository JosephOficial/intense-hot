import { useState, useEffect } from 'react';

const HeroCarousel = () => {
  const [currentSlide, setCurrentSlide] = useState(0);

  const slides = [
    '/lovable-uploads/cc4d8f2b-85d5-401e-9fe4-94b4b277ef27.png',
    '/lovable-uploads/78eb4cd7-f203-4629-884f-2e3a484627d4.png',
    '/lovable-uploads/c38c8452-ce3d-4690-ab0b-247641ba8b47.png',
  ];

  useEffect(() => {
    const timer = setInterval(() => {
      setCurrentSlide((prev) => (prev + 1) % slides.length);
    }, 4000);

    return () => clearInterval(timer);
  }, [slides.length]);

  return (
    <div className="relative h-[300px] w-[412px] mx-auto overflow-hidden">
      {slides.map((slide, index) => (
        <div
          key={index}
          className={`absolute inset-0 transition-opacity duration-1000 ${
            index === currentSlide ? 'opacity-100' : 'opacity-0'
          }`}
        >
          <img
            src={slide}
            alt={`Slide ${index + 1}`}
            className="h-full w-full object-contain"
          />
        </div>
      ))}
      <div className="absolute inset-0 bg-gradient-to-t from-black/80 to-transparent" />
    </div>
  );
};

export default HeroCarousel;