import { BottomNav } from "@/components/BottomNav";
import { useNavigate } from "react-router-dom";
import { Flame, Crown, Music, Heart, ShoppingBag, Sparkles, Radar, Store } from "lucide-react";
import { useMyShop } from "@/hooks/shops/useShops";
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
import { TestShopDialog } from "@/components/shops/TestShopDialog";
import { PartnersSection } from "@/components/partners/PartnersSection";
const Index = memo(() => {
  const navigate = useNavigate();
  const [testShopOpen, setTestShopOpen] = useState(false);

  // Initialize user presence tracking
  useUserPresence();

  // Use optimized user counts hook with real-time updates
  const {
    totalUsers,
    onlineUsers,
    loading: loadingUserCounts
  } = useOptimizedUserCounts();

  // Memoize carousel slides and extract image sources
  const carouselSlides = useMemo(() => [{
    id: "slide1",
    src: carrosel1,
    alt: "INTENSE HOT - Maior Comunidade do Meio Liberal"
  }, {
    id: "slide2",
    src: carrosel2,
    alt: "INTENSE HOT - Comunidade unida"
  }, {
    id: "slide3",
    src: carrosel3,
    alt: "INTENSE HOT - Sua diversão começa aqui"
  }], []);

  // Preload carousel and category images for better performance
  const imageUrls = useMemo(() => [...carouselSlides.map(slide => slide.src), "https://images.unsplash.com/photo-1533174072545-7a4b6ad7a6c3", "https://images.unsplash.com/photo-1516571748831-5d81767b788d", "https://images.unsplash.com/photo-1441986300917-64674bd600d8", "https://images.unsplash.com/photo-1607748862156-7c548e7e98f4", "https://images.unsplash.com/photo-1516589178581-6cd7833ae3b2"], [carouselSlides]);
  useImagePreloader({
    images: imageUrls,
    priority: true
  });

  // Título dinâmico para lojinhas — "SUA LOJINHA" se o usuário tem loja, senão "LOJAS DIVERSAS"
  const { data: myShop } = useMyShop();
  const shopsTitle = myShop ? "SUA LOJINHA" : "LOJAS DIVERSAS";

  // Memoize categories to prevent recreation on every render
  const categories = useMemo(() => [{
    id: 1,
    title: "Ranking de Indicações",
    users: "Ver ranking",
    icon: <Flame className="h-6 w-6 text-red-500" />,
    image: "https://images.unsplash.com/photo-1533174072545-7a4b6ad7a6c3",
    path: "/referrals"
  }, {
    id: 2,
    title: "Hot Vídeos",
    users: "Ver vídeos",
    icon: <Crown className="h-6 w-6 text-yellow-500" />,
    image: "https://images.unsplash.com/photo-1516571748831-5d81767b788d",
    path: "/explorar"
  }, {
    id: 3,
    title: "Loja Intense Hoot",
    users: "Ver produtos",
    icon: <ShoppingBag className="h-6 w-6 text-red-500" />,
    image: "https://images.unsplash.com/photo-1441986300917-64674bd600d8",
    path: "/loja"
  }, {
    id: 4,
    title: "Festas e Recados",
    users: "Ver festas",
    icon: <Music className="h-6 w-6 text-purple-500" />,
    image: "https://images.unsplash.com/photo-1607748862156-7c548e7e98f4",
    path: "/salas"
  }, {
    id: 5,
    title: "Casas de Swing",
    users: "Explorar",
    icon: <Heart className="h-6 w-6 text-pink-500" />,
    image: "https://images.unsplash.com/photo-1516589178581-6cd7833ae3b2",
    path: "/casas-de-swing"
  }, {
    id: 6,
    title: "Match",
    users: "Encontrar pares",
    icon: <Sparkles className="h-6 w-6 text-rose-500" />,
    image: "https://images.unsplash.com/photo-1529333166437-7750a6dd5a70",
    path: "/match"
  }, {
    id: 7,
    title: "Radar",
    users: "Quem está perto",
    icon: <Radar className="h-6 w-6 text-violet-500" />,
    image: "https://images.unsplash.com/photo-1557683316-973673baf926",
    path: "/radar"
  }, {
    id: 8,
    title: shopsTitle,
    users: "Ver lojas por região",
    icon: <Store className="h-6 w-6 text-amber-400" />,
    image: "https://images.unsplash.com/photo-1481437156560-3205f6a55735?auto=format&fit=crop&w=400&q=70",
    path: "/lojinhas"
  }, {
    id: 9,
    title: "LOJA TESTE",
    users: "Demo interativa",
    icon: <ShoppingBag className="h-6 w-6 text-emerald-400" />,
    image: "https://images.unsplash.com/photo-1584917865442-de89df76afd3?auto=format&fit=crop&w=400&q=70",
    path: "__test_shop__"
  }], [shopsTitle]);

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
    if (path === "__test_shop__") {
      setTestShopOpen(true);
      return;
    }
    navigate(path);
  }, [navigate, playClickSound]);
  const handleSubscribeClick = useCallback(() => {
    navigate("/registro");
  }, [navigate]);
  return <div className="min-h-screen bg-dark pb-24">
      {/* Carrossel de imagens */}
      <div className="relative w-full px-2 pt-2">
        <AutoCarousel slides={carouselSlides} />
      </div>

      <div className="px-6 py-6">
        
        <div className="categories-border w-full">
          <div className="categories-content">
            <div className="grid grid-cols-2 gap-4 px-4">
              {categories.slice(0, 2).map(category => <CategoryCard key={category.id} {...category} onClick={() => handleCategoryClick(category.path)} />)}
            </div>

            <div className="grid grid-cols-2 gap-4 px-4 mt-4">
              {categories.slice(2, 4).map(category => <CategoryCard key={category.id} {...category} onClick={() => handleCategoryClick(category.path)} />)}
            </div>
          </div>
        </div>
      </div>

      <PartnersSection />

      <div className="px-6 py-6">
        <div className="categories-border w-full">
          <div className="categories-content">
            <div className="grid grid-cols-2 gap-4 px-4">
              {categories.slice(4, 6).map(category => <CategoryCard key={category.id} {...category} onClick={() => handleCategoryClick(category.path)} />)}
            </div>

            <div className="grid grid-cols-2 gap-4 px-4 mt-4">
              {categories.slice(6, 8).map(category => <CategoryCard key={category.id} {...category} onClick={() => handleCategoryClick(category.path)} />)}
            </div>

            <div className="grid grid-cols-2 gap-4 px-4 mt-4">
              {categories.slice(8, 10).map(category => <CategoryCard key={category.id} {...category} onClick={() => handleCategoryClick(category.path)} />)}
            </div>
          </div>
        </div>
      </div>

      <TestShopDialog open={testShopOpen} onOpenChange={setTestShopOpen} />


      {/* Premium banner */}
      <PremiumBanner onSubscribeClick={handleSubscribeClick} />

      {/* User counter */}
      <UserCounter totalUsers={totalUsers} onlineUsers={onlineUsers} />

      <BottomNav />
    </div>;
});
Index.displayName = 'Index';
export default Index;