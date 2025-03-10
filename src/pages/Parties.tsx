
import { useState } from "react";
import { useNavigate } from "react-router-dom";
import { Heart, Calendar, MapPin, Users, Share2 } from "lucide-react";
import { Button } from "@/components/ui/button";
import { BottomNav } from "@/components/BottomNav";
import { Header } from "@/components/Header";
import { Party } from "@/types/swing";
import { toast } from "sonner";

// Sample data for parties
const partiesData: Party[] = [
  {
    id: "1",
    title: "Festa do Prazer",
    date: "25 Ago",
    time: "22:00",
    location: "São Paulo, SP",
    imageUrl: "/lovable-uploads/af767b5f-c1c5-484d-bbe9-6dd5ca1fe0e0.png",
    price: "R$ 150,00",
    attendees: 63,
    description: "Uma noite especial para casais e solteiros explorarem seus desejos.",
    isFeatured: true
  },
  {
    id: "2",
    title: "Noite Quente",
    date: "18 Ago",
    time: "23:00",
    location: "Rio de Janeiro, RJ",
    imageUrl: "/lovable-uploads/56b47731-6c87-498e-ba47-ebb6826aef6e.png",
    price: "R$ 120,00",
    attendees: 45,
    description: "Venha se divertir em um ambiente seguro e discreto."
  },
  {
    id: "3",
    title: "Encontro Liberal",
    date: "31 Ago",
    time: "21:30",
    location: "Brasília, DF",
    imageUrl: "/lovable-uploads/5623de5b-bc32-4006-b205-bfbab21f7f40.png",
    price: "R$ 100,00",
    attendees: 38,
    description: "Festa exclusiva para casais e pessoas solteiras."
  },
  {
    id: "4",
    title: "Noite das Fantasias",
    date: "10 Set",
    time: "22:00",
    location: "Belo Horizonte, MG",
    imageUrl: "/lovable-uploads/cbe80537-ef81-4ae7-9cd7-20046601c3b9.png",
    price: "R$ 180,00",
    attendees: 72,
    description: "Venha realizar suas fantasias em uma noite inesquecível."
  }
];

// Featured Party Component
function FeaturedParty({ party }: { party: Party }) {
  const [isFavorite, setIsFavorite] = useState(false);
  
  const toggleFavorite = (e: React.MouseEvent) => {
    e.stopPropagation();
    setIsFavorite(!isFavorite);
    toast.success(isFavorite ? "Removido dos favoritos" : "Adicionado aos favoritos");
  };
  
  const shareParty = (e: React.MouseEvent) => {
    e.stopPropagation();
    toast.success("Link copiado para a área de transferência");
  };
  
  return (
    <div className="relative w-full h-[280px] rounded-lg overflow-hidden mb-6 cursor-pointer neon-border">
      <img 
        src={party.imageUrl} 
        alt={party.title}
        className="w-full h-full object-cover"
      />
      <div className="absolute inset-0 bg-gradient-to-t from-black/90 via-black/60 to-transparent"></div>
      
      <div className="absolute top-2 right-2 flex space-x-2">
        <button 
          onClick={toggleFavorite}
          className="p-2 bg-black/60 rounded-full backdrop-blur-sm"
        >
          <Heart className={`h-5 w-5 ${isFavorite ? 'text-red-500 fill-red-500' : 'text-white'}`} />
        </button>
        <button 
          onClick={shareParty}
          className="p-2 bg-black/60 rounded-full backdrop-blur-sm"
        >
          <Share2 className="h-5 w-5 text-white" />
        </button>
      </div>
      
      <div className="absolute bottom-0 p-4 w-full">
        <h2 className="text-primary text-2xl font-bold mb-1">{party.title}</h2>
        <p className="text-white text-sm mb-3">{party.description}</p>
        
        <div className="flex flex-wrap gap-4 mb-4">
          <div className="flex items-center text-gray-300 text-xs">
            <Calendar className="h-4 w-4 mr-1 text-primary" />
            {party.date} • {party.time}
          </div>
          <div className="flex items-center text-gray-300 text-xs">
            <MapPin className="h-4 w-4 mr-1 text-primary" />
            {party.location}
          </div>
          <div className="flex items-center text-gray-300 text-xs">
            <Users className="h-4 w-4 mr-1 text-primary" />
            {party.attendees} confirmados
          </div>
        </div>
        
        <div className="flex justify-between items-center">
          <span className="text-primary font-bold">{party.price}</span>
          <Button className="bg-primary hover:bg-primary-hover text-black">
            Participar
          </Button>
        </div>
      </div>
    </div>
  );
}

// Party Card Component
function PartyCard({ party }: { party: Party }) {
  const [isFavorite, setIsFavorite] = useState(false);
  
  const toggleFavorite = (e: React.MouseEvent) => {
    e.stopPropagation();
    setIsFavorite(!isFavorite);
    toast.success(isFavorite ? "Removido dos favoritos" : "Adicionado aos favoritos");
  };
  
  return (
    <div className="rounded-lg overflow-hidden cursor-pointer bg-dark-lighter border border-gray-800 hover:border-primary/50 transition-all neon-border">
      <div className="relative h-40">
        <img 
          src={party.imageUrl} 
          alt={party.title}
          className="w-full h-full object-cover"
        />
        <button 
          onClick={toggleFavorite}
          className="absolute top-2 right-2 p-2 bg-black/60 rounded-full backdrop-blur-sm"
        >
          <Heart className={`h-4 w-4 ${isFavorite ? 'text-red-500 fill-red-500' : 'text-white'}`} />
        </button>
        <div className="absolute bottom-0 left-0 bg-black/70 px-2 py-1">
          <span className="text-primary text-xs font-bold">{party.price}</span>
        </div>
      </div>
      
      <div className="p-3">
        <h3 className="text-white font-bold mb-1">{party.title}</h3>
        
        <div className="flex flex-col space-y-1 mb-2">
          <div className="flex items-center text-gray-400 text-xs">
            <Calendar className="h-3 w-3 mr-1 text-primary" />
            {party.date} • {party.time}
          </div>
          <div className="flex items-center text-gray-400 text-xs">
            <MapPin className="h-3 w-3 mr-1 text-primary" />
            {party.location}
          </div>
          <div className="flex items-center text-gray-400 text-xs">
            <Users className="h-3 w-3 mr-1 text-primary" />
            {party.attendees} confirmados
          </div>
        </div>
        
        <Button 
          className="w-full bg-primary hover:bg-primary-hover text-black text-xs py-1 h-8"
          variant="default"
          size="sm"
        >
          Participar
        </Button>
      </div>
    </div>
  );
}

export default function Parties() {
  const navigate = useNavigate();
  
  const featuredParty = partiesData.find(party => party.isFeatured) || partiesData[0];
  const otherParties = partiesData.filter(party => party.id !== featuredParty.id);
  
  return (
    <div className="pb-20 bg-dark min-h-screen">
      <Header title="Festas" />
      
      <div className="px-4 pt-20 pb-4 max-w-md mx-auto">
        <h1 className="text-2xl font-bold text-white mb-6">Festas Liberais</h1>
        
        {/* Featured Party */}
        <FeaturedParty party={featuredParty} />
        
        {/* Party List */}
        <h2 className="text-xl font-semibold text-white mb-4">Próximas Festas</h2>
        <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
          {otherParties.map(party => (
            <PartyCard key={party.id} party={party} />
          ))}
        </div>
      </div>
      
      <BottomNav />
    </div>
  );
}
