import { BottomNav } from "@/components/BottomNav";
import { useNavigate } from "react-router-dom";
import { Flame, Crown, Music, Heart, ShoppingBag } from "lucide-react";
import { useState, useEffect, useMemo, useCallback, memo, Suspense } from "react";
import { CategoryCard } from "@/components/common/CategoryCard";
import { UserCounter } from "@/components/common/UserCounter";
import { PremiumBanner } from "@/components/common/PremiumBanner";
import { AutoCarousel } from "@/components/common/AutoCarousel";
import { OptimizedLoader } from "@/components/common/OptimizedLoader";
import { useImagePreloader } from "@/hooks/useImagePreloader";
import { useOptimizedUserCounts } from "@/hooks/useOptimizedSupabaseQuery";
import { useUserPresence } from "@/hooks/useUserPresence";
import { debounce } from "@/utils/performanceHelpers";
import carrosel1 from "@/assets/carrosel_1.webp";
import carrosel2 from "@/assets/carrosel_2.webp";
import carrosel3 from "@/assets/carrosel_3.webp";

const Index = memo(() => {
  const navigate = useNavigate();
  
  // Initialize user presence tracking
  useUserPresence();
  
  // Use optimized user counts hook with real-time updates
  const { totalUsers, onlineUsers, loading: loadingUserCounts } = useOptimizedUserCounts();

  // Memoize carousel slides and extract image sources
  const carouselSlides = useMemo(() => [
    {
      id: "slide1",
      src: carrosel1,
      alt: "INTENSE HOT - Maior Comunidade do Meio Liberal"
    },
    {
      id: "slide2", 
      src: carrosel2,
      alt: "INTENSE HOT - Comunidade unida"
    },
    {
      id: "slide3",
      src: carrosel3, 
      alt: "INTENSE HOT - Sua diversão começa aqui"
    }
  ], []);

  // Preload carousel and category images for better performance
  const imageUrls = useMemo(() => [
    ...carouselSlides.map(slide => slide.src),
    "https://images.unsplash.com/photo-1533174072545-7a4b6ad7a6c3",
    "https://images.unsplash.com/photo-1516571748831-5d81767b788d",
    "https://images.unsplash.com/photo-1441986300917-64674bd600d8",
    "https://images.unsplash.com/photo-1607748862156-7c548e7e98f4",
    "https://images.unsplash.com/photo-1516589178581-6cd7833ae3b2"
  ], [carouselSlides]);
  
  useImagePreloader({ images: imageUrls, priority: true });

  // Memoize categories to prevent recreation on every render
  const categories = useMemo(() => [
    {
      id: 1,
      title: "RANKING de  INDICAÇOES",
      users: "15.2k",
      icon: <Flame className="h-6 w-6 text-red-500" />,
      image: "https://images.unsplash.com/photo-1533174072545-7a4b6ad7a6c3",
      path: "/referrals"
    },
    {
      id: 2,
      title: "Divulgações",
      users: "8.7k",
      icon: <Crown className="h-6 w-6 text-yellow-500" />,
      image: "https://images.unsplash.com/photo-1516571748831-5d81767b788d",
      path: "/divulgacoes"
    },
    {
      id: 3,
      title: "LOJA INTENSE HOT 🔥",
      users: "VIP",
      icon: <ShoppingBag className="h-6 w-6 text-red-500" />,
      image: "https://images.unsplash.com/photo-1441986300917-64674bd600d8",
      path: "/loja"
    },
    {
      id: 4,
      title: "Festas",
      users: "12.4k",
      icon: <Music className="h-6 w-6 text-purple-500" />,
      image: "https://images.unsplash.com/photo-1607748862156-7c548e7e98f4",
      path: "/salas"
    },
    {
      id: 5,
      title: "Casas de Swing",
      users: "9.3k",
      icon: <Heart className="h-6 w-6 text-pink-500" />,
      image: "https://images.unsplash.com/photo-1516589178581-6cd7833ae3b2",
      path: "/casas-de-swing"
    },
  ], []);

  // Sound effect for clicks
  const playClickSound = useCallback(() => {
    try {
      const AudioContextClass = window.AudioContext || (window as any).webkitAudioContext;
      const audioContext = new AudioContextClass();
      const oscillator = audioContext.createOscillator();
      const gainNode = audioContext.createGain();
      
      oscillator.connect(gainNode);
      gainNode.connect(audioContext.destination);
      
      oscillator.frequency.setValueAtTime(800, audioContext.currentTime);
      oscillator.frequency.exponentialRampToValueAtTime(400, audioContext.currentTime + 0.1);
      
      gainNode.gain.setValueAtTime(0.1, audioContext.currentTime);
      gainNode.gain.exponentialRampToValueAtTime(0.01, audioContext.currentTime + 0.1);
      
      oscillator.start(audioContext.currentTime);
      oscillator.stop(audioContext.currentTime + 0.1);
    } catch (error) {
      console.log('Audio not supported');
    }
  }, []);

  // Optimize navigation handlers with useCallback
  const handleCategoryClick = useCallback((path: string) => {
    playClickSound();
    navigate(path);
  }, [navigate, playClickSound]);

  const handleSubscribeClick = useCallback(() => {
    navigate("/registro");
  }, [navigate]);

  return (
    <div className="min-h-screen bg-dark pb-16">
      {/* Carrossel de imagens */}
      <div className="relative h-[256px] w-full">
        <AutoCarousel slides={carouselSlides} height="h-[256px]" />
      </div>

      <div className="px-6 py-6">
        <h2 className="mb-4 text-xl font-semibold text-white">Categorias</h2>
        
        <div className="categories-border w-full">
          <div className="categories-content">
            <div className="grid grid-cols-2 gap-4 px-4">
              {categories.slice(0, 2).map((category) => (
                <CategoryCard
                  key={category.id}
                  {...category}
                  onClick={() => handleCategoryClick(category.path)}
                />
              ))}
            </div>
            
            {/* Loja no meio (centralizada) */}
            <div className="flex justify-center my-4 px-4">
              <div className="w-[calc(50%-0.5rem)]">
                <CategoryCard
                  key={categories[2].id}
                  {...categories[2]}
                  onClick={() => handleCategoryClick(categories[2].path)}
                />
              </div>
            </div>

            <div className="grid grid-cols-2 gap-4 px-4">
              {categories.slice(3).map((category) => (
                <CategoryCard
                  key={category.id}
                  {...category}
                  onClick={() => handleCategoryClick(category.path)}
                />
              ))}
            </div>
          </div>
        </div>
      </div>

      {/* Premium banner */}
      <PremiumBanner onSubscribeClick={handleSubscribeClick} />

      {/* User counter */}
      <UserCounter totalUsers={totalUsers} onlineUsers={onlineUsers} />

      <BottomNav />
    </div>
  );
});

Index.displayName = 'Index';

export default Index;