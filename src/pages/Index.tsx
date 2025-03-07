
import { BottomNav } from "@/components/BottomNav";
import { Button } from "@/components/ui/button";
import { useNavigate } from "react-router-dom";
import { Flame, Crown, Music, Heart } from "lucide-react";
import { useState, useEffect } from "react";
import { supabase } from "@/integrations/supabase/client";

const Index = () => {
  const navigate = useNavigate();
  const [totalUsers, setTotalUsers] = useState(0);
  const [onlineUsers, setOnlineUsers] = useState(0);

  useEffect(() => {
    const fetchUserCounts = async () => {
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
    };

    fetchUserCounts();
  }, []);

  const categories = [
    {
      id: 1,
      title: "Mais Ativos",
      users: "15.2k",
      icon: <Flame className="h-6 w-6 text-red-500" />,
      image: "https://images.unsplash.com/photo-1533174072545-7a4b6ad7a6c3",
      path: "/referrals"
    },
    {
      id: 2,
      title: "Premium",
      users: "8.7k",
      icon: <Crown className="h-6 w-6 text-yellow-500" />,
      image: "https://images.unsplash.com/photo-1516571748831-5d81767b788d",
      path: "/salas"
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
      title: "Casais",
      users: "9.3k",
      icon: <Heart className="h-6 w-6 text-pink-500" />,
      image: "https://images.unsplash.com/photo-1516589178581-6cd7833ae3b2",
      path: "/salas"
    },
  ];

  return (
    <div className="min-h-screen pb-16">
      <div 
        className="relative h-[300px] w-full bg-cover p-6"
        style={{
          backgroundImage: "url('/lovable-uploads/56b47731-6c87-498e-ba47-ebb6826aef6e.png')",
          backgroundColor: '#1A1F2C',
          backgroundSize: 'cover',
          backgroundPosition: 'center',
          backgroundRepeat: 'no-repeat'
        }}
      >
        <div className="absolute inset-0 bg-gradient-to-t from-black/80 to-transparent" />
        <div className="relative z-10 flex h-full flex-col items-center justify-center">
          <div className="bg-black/30 backdrop-blur-xl rounded-2xl p-6 border border-white/10 shadow-lg transition-all duration-300 hover:border-white hover:border-opacity-70 hover:shadow-white/20 mb-8">
            <div className="space-y-2 font-mono">
              <div className="flex items-center justify-between gap-4">
                <div className="text-primary text-xl">
                  <span className="opacity-70">Total:</span>
                  <span className="ml-2 text-2xl">{totalUsers.toString().padStart(2, '0')}</span>
                </div>
                <div className="w-px h-8 bg-primary/20" />
                <div className="text-primary text-xl">
                  <span className="opacity-70">Online:</span>
                  <span className="ml-2 text-2xl">{onlineUsers.toString().padStart(2, '0')}</span>
                </div>
              </div>
            </div>
          </div>
          
          <h1 className="mb-2 text-3xl font-bold text-white">
            Bem-vindo ao INTENSE HOT
          </h1>
          <p className="text-lg text-gray-200">
            Conecte-se com pessoas incríveis de todo o Brasil
          </p>
        </div>
      </div>

      <div className="p-6">
        <h2 className="mb-4 text-xl font-semibold text-white">Categorias</h2>
        <div className="grid grid-cols-2 gap-4">
          {categories.map((category) => (
            <div
              key={category.id}
              onClick={() => navigate(category.path)}
              className="group relative cursor-pointer overflow-hidden rounded-xl border border-gray-800 neon-border"
            >
              <div className="aspect-[16/9]">
                <img
                  src={category.image}
                  alt={category.title}
                  className="h-full w-full object-cover transition-transform duration-300 group-hover:scale-110"
                />
              </div>
              <div className="absolute inset-0 bg-gradient-to-t from-black/80 via-black/50 to-transparent" />
              <div className="absolute bottom-0 left-0 right-0 p-4">
                <div className="flex items-center justify-between">
                  <div className="flex items-center space-x-2">
                    {category.icon}
                    <span className="text-lg font-medium text-white">
                      {category.title}
                    </span>
                  </div>
                  <span className="text-sm text-gray-300">{category.users}</span>
                </div>
              </div>
            </div>
          ))}
        </div>
      </div>

      {/* User counter box above premium section */}
      <div className="mx-auto w-fit my-4">
        <div className="bg-black/30 backdrop-blur-xl rounded-2xl p-4 border border-white/10 shadow-lg transition-all duration-300 hover:border-white hover:border-opacity-70 hover:shadow-white/20">
          <div className="space-y-2 font-mono">
            <div className="flex items-center justify-between gap-4">
              <div className="text-primary text-lg">
                <span className="opacity-70">Total:</span>
                <span className="ml-2 text-xl">{totalUsers.toString().padStart(2, '0')}</span>
              </div>
              <div className="w-px h-6 bg-primary/20" />
              <div className="text-primary text-lg">
                <span className="opacity-70">Online:</span>
                <span className="ml-2 text-xl">{onlineUsers.toString().padStart(2, '0')}</span>
              </div>
            </div>
          </div>
        </div>
      </div>

      <div className="mx-4 my-2 overflow-hidden rounded-xl bg-gradient-to-r from-blue-600 to-purple-600">
        <div className="relative">
          <img
            src="https://images.unsplash.com/photo-1492684223066-81342ee5ff30"
            alt="Premium"
            className="h-48 w-full object-cover opacity-30"
          />
          <div className="absolute inset-0 bg-gradient-to-r from-blue-600/80 to-purple-600/80" />
          <div className="absolute inset-0 p-6">
            <div className="flex h-full flex-col justify-center">
              <h3 className="mb-2 text-2xl font-bold text-white">Seja Premium!</h3>
              <p className="mb-4 text-gray-200">Acesse salas exclusivas e muito mais!</p>
              <Button 
                onClick={() => navigate("/registro")}
                className="w-fit bg-white text-primary hover:bg-gray-100"
              >
                Assinar Agora
              </Button>
            </div>
          </div>
        </div>
      </div>

      <BottomNav />
    </div>
  );
};

export default Index;
