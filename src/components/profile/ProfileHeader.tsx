import { MapPin } from "lucide-react";
import { Button } from "@/components/ui/button";
import { useNavigate } from "react-router-dom";

interface ProfileHeaderProps {
  profile: {
    avatar_url: string | null;
    full_name: string;
    is_couple: boolean;
    partner_name: string | null;
    city: string | null;
    state: string | null;
  };
  isOwnProfile: boolean;
}

export function ProfileHeader({ profile, isOwnProfile }: ProfileHeaderProps) {
  const navigate = useNavigate();
  
  return (
    <div className="relative h-[70vh]">
      {profile.avatar_url ? (
        <div className="absolute inset-0">
          <img
            src={profile.avatar_url}
            alt={profile.full_name}
            className="w-full h-full object-cover"
          />
          <div className="absolute inset-0 bg-gradient-to-b from-transparent via-black/40 to-black/80" />
        </div>
      ) : (
        <div className="absolute inset-0 bg-gradient-to-b from-dark-lighter to-dark" />
      )}
      
      <div className="absolute bottom-0 left-0 right-0 p-6 text-white">
        <div className="flex justify-between items-end">
          <div>
            <h1 className="text-3xl font-bold mb-2">{profile.full_name}</h1>
            {profile.is_couple && profile.partner_name && (
              <h2 className="text-xl text-gray-200 mb-2">& {profile.partner_name}</h2>
            )}
            
            <div className="flex items-center text-gray-200 mb-4">
              <MapPin className="h-5 w-5 mr-1" />
              <span className="text-sm">
                {profile.city}
                {profile.state && `, ${profile.state}`}
              </span>
            </div>
          </div>

          {isOwnProfile && (
            <Button 
              onClick={() => navigate('/registro')}
              className="bg-cyan-500 hover:bg-cyan-600 text-white px-6 rounded-full text-sm"
            >
              EDITAR PERFIL
            </Button>
          )}
        </div>
      </div>
    </div>
  );
}