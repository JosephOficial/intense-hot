import { BottomNav } from "@/components/BottomNav";
import { useNavigate } from "react-router-dom";
import { Flame, Crown, Music, Heart, ShoppingBag } from "lucide-react";
import { useState, useEffect, useMemo, useCallback } from "react";
import { supabase } from "@/integrations/supabase/client";
import { CategoryCard } from "@/components/common/CategoryCard";
import { UserCounter } from "@/components/common/UserCounter";
import { PremiumBanner } from "@/components/common/PremiumBanner";
import { AutoCarousel } from "@/components/common/AutoCarousel";

const Index = () => {
  const navigate = useNavigate();
  const [totalUsers, setTotalUsers] = useState(0);
  const [onlineUsers, setOnlineUsers] = useState(0);

  // Memoize carousel slides
  const carouselSlides = useMemo(() => [
    {
      id: "slide1",
      src: "/lovable-uploads/0171a9bf-3a05-4a62-8e57-7e4804179a94.png",
      alt: "INTENSE HOT - Conecte-se com pessoas incríveis"
    },
    {
      id: "slide2", 
      src: "/lovable-uploads/4ff0c02f-592e-4507-927b-eee69d05077b.png",
      alt: "Promoções especiais INTENSE HOT"
    },
    {
      id: "slide3",
      src: "/lovable-uploads/5623de5b-bc32-4006-b205-bfbab21f7f40.png", 
      alt: "INTENSE HOT - Sua plataforma de encontros"
    }
  ], []);

  // Optimize data fetching with useCallback
  const fetchUserCounts = useCallback(async () => {
    const { count: total } = await supabase
      .from('profiles')
      .select('*', { count: 'exact', head: true });
    
    setTotalUsers(total || 0);

    const channel = supabase.channel('online_users')
      .on('presence', { event: 'sync' }, () => {
        const state = channel.presenceState();
        setOnlineUsers(Object.keys(state).length);
      })
      .subscribe();

    return () => {
      channel.unsubscribe();
    };
  }, []);

  useEffect(() => {
    fetchUserCounts();
  }, [fetchUserCounts]);

  // Memoize categories to prevent recreation on every render
  const categories = useMemo(() => [
    {
      id: 1,
      title: "RANKING de indicações",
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
      <div className="relative h-[300px] w-full">
        <AutoCarousel slides={carouselSlides} />
      </div>

      <div className="categories-section">
        <div className="categories-border-wrapper">
          <h2 className="categories-title text-xl font-semibold text-white">Categorias</h2>
          
          <div className="categories-content-wrapper max-w-sm mx-auto">
            <div className="grid grid-cols-2 gap-4">
              {categories.slice(0, 2).map((category) => (
                <CategoryCard
                  key={category.id}
                  {...category}
                  onClick={() => handleCategoryClick(category.path)}
                />
              ))}
            </div>
            
            {/* Loja no meio (centralizada) */}
            <div className="flex justify-center my-4">
              <div className="w-[calc(50%-0.5rem)]">
                <CategoryCard
                  key={categories[2].id}
                  {...categories[2]}
                  onClick={() => handleCategoryClick(categories[2].path)}
                />
              </div>
            </div>

            <div className="grid grid-cols-2 gap-4">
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

      {/* User counter */}
      <UserCounter totalUsers={totalUsers} onlineUsers={onlineUsers} />

      {/* Premium banner */}
      <PremiumBanner onSubscribeClick={handleSubscribeClick} />

      <BottomNav />
    </div>
  );
};

export default Index;