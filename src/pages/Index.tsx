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
      {/* Hero Section */}
      <section 
        className="relative h-[300px] w-full bg-cover"
        style={{
          backgroundImage: "url('/lovable-uploads/56b47731-6c87-498e-ba47-ebb6826aef6e.png')",
          backgroundColor: '#1A1F2C',
          backgroundSize: 'cover',
          backgroundPosition: 'center',
          backgroundRepeat: 'no-repeat'
        }}
      >
        <div className="absolute inset-0 bg-gradient-to-t from-black/80 to-transparent" />
        <div className="relative z-10 flex h-full flex-col justify-end p-6">
          <h1 className="mb-2 text-2xl md:text-3xl lg:text-4xl font-bold text-white">
            Bem-vindo ao INTENSE HOT
          </h1>
          <p className="text-base md:text-lg text-gray-200">
            Conecte-se com pessoas incríveis de todo o Brasil
          </p>
        </div>
      </section>

      <div className="home-grid">
        {/* Categories Section */}
        <section className="home-section col-span-full">
          <h2 className="text-xl font-semibold text-white mb-6">Categorias</h2>
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-6 px-4">
            {categories.map((category) => (
              <div
                key={category.id}
                onClick={() => navigate("/salas")}
                className="group relative cursor-pointer overflow-hidden rounded-xl transition-transform hover:scale-105 shadow-lg"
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
                    <div className="flex items-center space-x-3">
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
        </section>

        {/* Premium Banner */}
        <section className="premium-banner">
          <div className="overflow-hidden rounded-xl bg-gradient-to-r from-blue-600 to-purple-600">
            <div className="relative">
              <img
                src="https://images.unsplash.com/photo-1492684223066-81342ee5ff30"
                alt="Premium"
                className="h-48 w-full object-cover opacity-30"
              />
              <div className="absolute inset-0 bg-gradient-to-r from-blue-600/80 to-purple-600/80" />
              <div className="absolute inset-0 p-6">
                <div className="flex h-full flex-col justify-center">
                  <h3 className="mb-2 text-xl md:text-2xl font-bold text-white">Seja Premium!</h3>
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
        </section>
      </div>

      <BottomNav />
    </div>
  );
};

export default Index;