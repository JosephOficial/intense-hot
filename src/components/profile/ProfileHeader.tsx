import { MapPin, Heart } from "lucide-react";
import { Button } from "@/components/ui/button";
import { useNavigate } from "react-router-dom";
import { Avatar, AvatarFallback, AvatarImage } from "@/components/ui/avatar";

interface ProfileHeaderProps {
  profile: {
    avatar_url: string | null;
    full_name: string;
    is_couple: boolean;
    partner_name: string | null;
    partner_avatar_url: string | null;
    city: string | null;
    state: string | null;
  };
  isOwnProfile: boolean;
}

export function ProfileHeader({ profile, isOwnProfile }: ProfileHeaderProps) {
  const navigate = useNavigate();
  
  return (
    <div className="relative h-[60vh] min-h-[400px]">
      <div className="absolute inset-0">
        {profile.avatar_url ? (
          <img
            src={profile.avatar_url}
            alt={profile.full_name}
            className="w-full h-full object-cover"
          />
        ) : (
          <div className="w-full h-full bg-gradient-to-b from-dark-lighter to-dark" />
        )}
        <div className="absolute inset-0 bg-gradient-to-b from-transparent via-dark/50 to-dark" />
      </div>
      
      <div className="absolute bottom-0 left-0 right-0 p-6 text-white">
        <div className="max-w-4xl mx-auto">
          <div className="flex flex-col md:flex-row md:items-end md:justify-between">
            <div className="space-y-4">
              <div className="flex items-center space-x-4">
                <div className="relative">
                  <Avatar className="h-24 w-24 border-2 border-white">
                    <AvatarImage src={profile.avatar_url || ''} />
                    <AvatarFallback>{profile.full_name[0]}</AvatarFallback>
                  </Avatar>
                  
                  {profile.is_couple && profile.partner_avatar_url && (
                    <div className="absolute -right-4 -bottom-2">
                      <Avatar className="h-20 w-20 border-2 border-white">
                        <AvatarImage src={profile.partner_avatar_url} />
                        <AvatarFallback>
                          {profile.partner_name?.[0]}
                        </AvatarFallback>
                      </Avatar>
                      <Heart className="absolute -bottom-1 -right-1 h-6 w-6 text-red-500 fill-red-500" />
                    </div>
                  )}
                </div>
                
                <div>
                  <h1 className="text-4xl font-bold">{profile.full_name}</h1>
                  {profile.is_couple && profile.partner_name && (
                    <h2 className="text-2xl text-gray-200">& {profile.partner_name}</h2>
                  )}
                </div>
              </div>
              
              {(profile.city || profile.state) && (
                <div className="flex items-center text-gray-200">
                  <MapPin className="h-5 w-5 mr-2" />
                  <span>
                    {profile.city}
                    {profile.state && `, ${profile.state}`}
                  </span>
                </div>
              )}
            </div>

            {isOwnProfile && (
              <Button 
                onClick={() => navigate('/registro')}
                className="mt-4 md:mt-0 bg-cyan-500 hover:bg-cyan-600 text-white px-6"
              >
                EDITAR PERFIL
              </Button>
            )}
          </div>
        </div>
      </div>
    </div>
  );
}