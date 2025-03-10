
import { useState } from "react";
import { useNavigate } from "react-router-dom";
import { toast } from "@/components/ui/use-toast";
import { ScrollArea } from "@/components/ui/scroll-area";
import { Header } from "@/components/Header";
import { BottomNav } from "@/components/BottomNav";
import { FeaturedCarousel } from "@/components/swing/FeaturedCarousel";
import { EventsSection } from "@/components/swing/EventsSection";
import { HousesSection } from "@/components/swing/HousesSection";
import { SwingHouse } from "@/types/swing";

export default function SwingHouses() {
  const navigate = useNavigate();
  const [swingHouses, setSwingHouses] = useState<SwingHouse[]>([
    {
      id: "1",
      name: "Enigma Club",
      imageUrl: "https://images.unsplash.com/photo-1518770660439-4636190af475",
      location: "São Paulo, SP",
      rating: 4.8,
      isFavorite: false,
      featuredEvents: [
        {
          id: "101",
          title: "CUCKOLDING",
          date: "01/02/2024",
          time: "22:00",
          description: "APROVEITE ESSA NOITE FANTASIOSA PARA TER RELAÇÕES COM NOVINHAS E CASADAS",
          price: "R$ 150,00",
          highlight: "HOT WIVES"
        },
        {
          id: "102",
          title: "Pool Party de Verão",
          date: "05/08/2023",
          time: "14:00",
          description: "Festa na piscina com música e diversão garantida."
        }
      ]
    },
    {
      id: "2",
      name: "Swing do Prazer",
      imageUrl: "https://images.unsplash.com/photo-1488590528505-98d2b5aba04b",
      location: "Rio de Janeiro, RJ",
      rating: 4.6,
      isFavorite: false,
      featuredEvents: [
        {
          id: "201",
          title: "NOITE DO MÉNAGE",
          date: "09/08/2023",
          time: "23:00",
          description: "CASAIS, HOMENS E MULHERES - NOITE AGITADA",
          price: "R$ 190,00",
          highlight: "HOT SINGLES"
        }
      ]
    },
    {
      id: "3",
      name: "Enigma Club",
      imageUrl: "https://images.unsplash.com/photo-1461749280684-dccba630e2f6",
      location: "Belo Horizonte, MG",
      rating: 4.7,
      isFavorite: false,
      featuredEvents: [
        {
          id: "301",
          title: "TERÇA NELA",
          date: "30/07/2023",
          time: "21:00",
          description: "DEIXE A MULHER EM FOCO, ROLE DIFERENCIADO P/ HOMENS QUE GOSTAM DE DIVIDIR SUA MULHER",
          price: "R$ 200,00",
          highlight: "FREE STYLE"
        },
        {
          id: "302",
          title: "Festival de Verão",
          date: "12/08/2023",
          time: "15:00",
          description: "Três dias de festa com atrações especiais."
        }
      ]
    }
  ]);

  const featuredHouses = swingHouses.map(house => ({
    id: house.id,
    title: house.name,
    subtitle: house.featuredEvents[0]?.title || "Eventos exclusivos",
    description: "Conheça como funciona uma balada liberal.",
    imageUrl: house.imageUrl
  }));

  const toggleFavorite = (id: string) => {
    setSwingHouses(
      swingHouses.map(house =>
        house.id === id ? { ...house, isFavorite: !house.isFavorite } : house
      )
    );
    const house = swingHouses.find(h => h.id === id);
    if (house) {
      toast({
        title: house.isFavorite ? "Removido dos favoritos" : "Adicionado aos favoritos",
        description: `${house.name} foi ${house.isFavorite ? "removido dos" : "adicionado aos"} seus favoritos.`,
      });
    }
  };

  const shareHouse = (house: SwingHouse) => {
    // In a real app, this would use the Web Share API or a custom sharing solution
    toast({
      title: "Compartilhado!",
      description: `O link para ${house.name} foi copiado para a área de transferência.`,
    });
  };

  const navigateToEventDetails = (houseId: string, eventId: string) => {
    // In a real app, this would navigate to a detailed event page
    toast({
      title: "Em desenvolvimento",
      description: "A página de detalhes do evento estará disponível em breve.",
    });
  };

  return (
    <div className="min-h-screen pb-16 bg-dark">
      <Header title="Casas de Swing" />
      
      <div className="pt-16 pb-2">
        <div className="px-4 py-2">
          <h1 className="text-2xl font-bold text-white mb-2">Casas de Swing</h1>
          <p className="text-gray-400 mb-4">Descubra os melhores locais e eventos para casais</p>
        </div>
        
        <ScrollArea className="h-[calc(100vh-8rem)]">
          {/* Featured House Carousel */}
          <div className="mb-6">
            <h2 className="text-xl font-semibold text-white px-4 mb-2 uppercase">Casa em destaque</h2>
            <FeaturedCarousel items={featuredHouses} />
          </div>
          
          <div className="p-4 space-y-6">
            {/* Event Cards Section */}
            <EventsSection 
              swingHouses={swingHouses} 
              onEventClick={navigateToEventDetails}
            />
            
            {/* Swing Houses Section */}
            <HousesSection 
              swingHouses={swingHouses}
              onToggleFavorite={toggleFavorite}
              onShare={shareHouse}
              onEventClick={navigateToEventDetails}
              onViewAllClick={(houseId) => navigate(`/swing-houses/${houseId}`)}
            />
          </div>
        </ScrollArea>
      </div>
      
      <BottomNav />
    </div>
  );
}
