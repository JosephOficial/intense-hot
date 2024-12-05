import { ChevronLeft, MapPin } from "lucide-react";
import { Button } from "@/components/ui/button";
import { useNavigate } from "react-router-dom";
import { Profile } from "./types";

interface ProfileCoverProps {
  profile: Profile;
  isOwnProfile: boolean;
}

export function ProfileCover({ profile, isOwnProfile }: ProfileCoverProps) {
  const navigate = useNavigate();

  return (
    <div className="relative h-[40vh]">
      <button 
        onClick={() => navigate(-1)} 
        className="absolute top-6 left-6 z-10 text-white p-2"
      >
        <ChevronLeft className="h-8 w-8" />
      </button>
      
      <div className="absolute inset-0">
        {profile.avatar_url ? (
          <img
            src={profile.avatar_url}
            alt={profile.full_name}
            className="w-full h-full object-cover"
          />
        ) : (
          <div className="w-full h-full bg-gradient-to-b from-gray-800 to-dark" />
        )}
        <div className="absolute inset-0 bg-gradient-to-b from-transparent via-black/40 to-black/80" />
      </div>

      <div className="absolute bottom-6 left-6 right-6 text-white">
        <div className="flex items-center space-x-2">
          <h1 className="text-3xl font-bold">{profile.full_name}</h1>
          {profile.availability_status === "online" && (
            <span className="w-3 h-3 bg-green-500 rounded-full" />
          )}
        </div>
        
        <div className="flex items-center text-gray-200 mt-2">
          <MapPin className="h-5 w-5 mr-1" />
          <span>
            {profile.city}
            {profile.state && `, ${profile.state}`}
          </span>
        </div>
      </div>

      {isOwnProfile && (
        <Button 
          variant="outline" 
          className="absolute top-6 right-6 bg-white/10 hover:bg-white/20 text-white border-none"
          onClick={() => navigate('/register')}
        >
          Editar Perfil
        </Button>
      )}
    </div>
  );
}