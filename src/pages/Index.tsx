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
      title: "Festas",
      users: "12.4k",
      icon: <Music className="h-6 w-6 text-purple-500" />,
      image: "https://images.unsplash.com/photo-1607748862156-7c548e7e98f4",
      path: "/salas"
    },
    {
      id: 4,
      title: "Casas de Swing",
      users: "9.3k",
      icon: <Heart className="h-6 w-6 text-pink-500" />,
      image: "https://images.unsplash.com/photo-1516589178581-6cd7833ae3b2",
      path: "/casas-de-swing"
    },
  ], []);

  // Optimize navigation handlers with useCallback
  const handleCategoryClick = useCallback((path: string) => {
    navigate(path);
  }, [navigate]);

  const handleSubscribeClick = useCallback(() => {
    navigate("/registro");
  }, [navigate]);

  return (
    <div className="min-h-screen pb-16">
      {/* Carrossel de imagens */}
      <div className="relative h-[300px] w-full p-6">
        <AutoCarousel slides={carouselSlides} />
      </div>

      <div className="p-6">
        <h2 className="mb-4 text-xl font-semibold text-white">Categorias</h2>
        <div className="grid grid-cols-2 gap-4">
          {categories.map((category) => (
            <CategoryCard
              key={category.id}
              {...category}
              onClick={() => handleCategoryClick(category.path)}
            />
          ))}
        </div>

        {/* Loja Intense Hot */}
        <div className="mt-6 flex justify-center">
          <div
            onClick={() => navigate("/loja")}
            className="group relative cursor-pointer overflow-hidden rounded-xl border border-red-500 neon-border bg-gradient-to-br from-red-500/20 to-orange-500/20 p-4 transition-all duration-300 hover:scale-105 hover:shadow-lg hover:shadow-red-500/25"
          >
            <div className="flex items-center justify-center space-x-3">
              <ShoppingBag className="h-8 w-8 text-red-500" />
              <span className="text-xl font-bold text-white">
                LOJA INTENSE HOT 🔥
              </span>
            </div>
            <p className="mt-2 text-center text-sm text-gray-300">
              Produtos exclusivos para você
            </p>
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