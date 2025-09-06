
import { useState, useEffect } from "react";
import { Header } from "@/components/Header";
import { BottomNav } from "@/components/BottomNav";
import { PartyCard } from "@/components/parties/PartyCard";
import { FeaturedParty } from "@/components/parties/FeaturedParty";
import { ModelsCarousel } from "@/components/parties/ModelsCarousel";
import { Party, PartyModel } from "@/types/swing";

export default function Parties() {
  const [parties, setParties] = useState<Party[]>([]);
  const [models, setModels] = useState<PartyModel[]>([]);
  
  useEffect(() => {
    // Mock data - in a real app, this would be fetched from an API
    const mockModels: PartyModel[] = [
      { id: "1", name: "Miguel", imageUrl: "https://images.unsplash.com/photo-1542909168-82c3e7fdca5c" },
      { id: "2", name: "Julia", imageUrl: "https://images.unsplash.com/photo-1494790108377-be9c29b29330" },
      { id: "3", name: "Laura", imageUrl: "https://images.unsplash.com/photo-1534528741775-53994a69daeb" },
      { id: "4", name: "Marcos", imageUrl: "https://images.unsplash.com/photo-1507003211169-0a1dd7228f2d" },
      { id: "5", name: "Patrícia", imageUrl: "https://images.unsplash.com/photo-1529626455594-4ff0802cfb7e" },
      { id: "6", name: "Amanda", imageUrl: "https://images.unsplash.com/photo-1531746020798-e6953c6e8e04" },
      { id: "7", name: "João M.", imageUrl: "https://images.unsplash.com/photo-1539571696357-5a69c17a67c6" },
      { id: "8", name: "Gabriela", imageUrl: "https://images.unsplash.com/photo-1524504388940-b1c1722653e1" },
      { id: "9", name: "Ronaldo", imageUrl: "https://images.unsplash.com/photo-1506794778202-cad84cf45f1d" },
      { id: "10", name: "Roberta", imageUrl: "https://images.unsplash.com/photo-1488426862026-3ee34a7d66df" },
      { id: "11", name: "Mateus", imageUrl: "https://images.unsplash.com/photo-1519085360753-af0119f7cbe7" },
      { id: "12", name: "Carla", imageUrl: "https://images.unsplash.com/photo-1544005313-94ddf0286df2" },
      { id: "13", name: "Leila", imageUrl: "https://images.unsplash.com/photo-1531123897727-8f129e1688ce" },
    ];
    
    const mockParties: Party[] = [
      { 
        id: "1", 
        name: "Festa Exclusiva", 
        imageUrl: "https://images.unsplash.com/photo-1529778873920-4da98f6b73b1",
        price: "R$ 200/casal", 
        date: "Hoje, 22:00", 
        location: "Local Reservado",
        isFeatured: true
      },
      { 
        id: "2", 
        name: "Festa Deluxe", 
        imageUrl: "https://images.unsplash.com/photo-1496024840928-4c417adf211d",
        price: "R$ 150/casal", 
        date: "Sex, 21:00", 
        location: "Centro"
      },
      { 
        id: "3", 
        name: "Ensaio Prime", 
        imageUrl: "https://images.unsplash.com/photo-1485872299829-c673f5194813",
        price: "R$ 180/casal", 
        date: "Sáb, 22:00", 
        location: "Zona Sul"
      },
    ];
    
    setModels(mockModels);
    setParties(mockParties);
  }, []);

  const featuredParty = parties.find(party => party.isFeatured);

  return (
    <div className="flex min-h-screen flex-col bg-dark pb-16 pt-16">
      <Header title="Festas" />
      
      {/* Models Carousel */}
      <div className="pb-3 pt-2">
        <ModelsCarousel models={models} />
      </div>
      
      {/* Featured Party Section */}
      {featuredParty && (
        <div className="mb-4 px-4">
          <FeaturedParty party={featuredParty} />
        </div>
      )}
      
      {/* Party Grid */}
      <div className="grid grid-cols-1 gap-4 px-4 sm:grid-cols-2 md:grid-cols-3 lg:grid-cols-4">
        {parties.filter(party => !party.isFeatured).map(party => (
          <PartyCard key={party.id} party={party} />
        ))}
      </div>
      
      <BottomNav />
    </div>
  );
}
