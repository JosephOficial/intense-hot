import { BottomNav } from "@/components/BottomNav";
import { Button } from "@/components/ui/button";
import { useNavigate } from "react-router-dom";
import { Flame, Crown, Music } from "lucide-react";

const Index = () => {
  const navigate = useNavigate();

  const categories = [
    {
      id: 1,
      title: "Mais Ativos",
      users: "15.2k",
      icon: <Flame className="h-6 w-6 text-red-500" />,
      image: "https://images.unsplash.com/photo-1533174072545-7a4b6ad7a6c3",
    },
    {
      id: 2,
      title: "Premium",
      users: "8.7k",
      icon: <Crown className="h-6 w-6 text-yellow-500" />,
      image: "https://images.unsplash.com/photo-1516571748831-5d81767b788d",
    },
    {
      id: 3,
      title: "Festas",
      users: "12.4k",
      icon: <Music className="h-6 w-6 text-purple-500" />,
      image: "https://images.unsplash.com/photo-1607748862156-7c548e7e98f4",
    },
  ];

  return (
    <div className="min-h-screen pb-16">
      <div 
        className="relative h-[300px] w-full bg-cover bg-center p-6"
        style={{
          backgroundImage: "url('https://images.unsplash.com/photo-1485827404703-89b55fcc595e')",
        }}
      >
        <div className="absolute inset-0 bg-gradient-to-t from-black/80 to-transparent" />
        <div className="relative z-10 mt-auto flex h-full flex-col justify-end">
          <h1 className="mb-2 text-4xl font-bold text-white">
            Bem-vindo ao BrasilChat
          </h1>
          <p className="text-lg text-gray-200">
            Conecte-se com pessoas incríveis de todo o Brasil
          </p>
        </div>
      </div>

      <div className="p-6">
        <h2 className="mb-4 text-xl font-semibold text-white">Categorias</h2>
        <div className="grid gap-4 md:grid-cols-3">
          {categories.map((category) => (
            <div
              key={category.id}
              onClick={() => navigate("/salas")}
              className="group relative cursor-pointer overflow-hidden rounded-xl"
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

      <BottomNav />
    </div>
  );
};

export default Index;