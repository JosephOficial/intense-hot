import { useState, useEffect } from "react";
import { useParams, useNavigate } from "react-router-dom";
import { useUser } from "@supabase/auth-helpers-react";
import { ChevronLeft, MapPin, Star } from "lucide-react";
import { Button } from "@/components/ui/button";
import { useToast } from "@/components/ui/use-toast";
import { supabase } from "@/integrations/supabase/client";
import { PhotoGallery } from "./PhotoGallery";

export function UserProfile() {
  const { userId } = useParams();
  const navigate = useNavigate();
  const { toast } = useToast();
  const currentUser = useUser();
  const [profile, setProfile] = useState<any>(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    if (userId) {
      getProfile();
    }
  }, [userId]);

  const getProfile = async () => {
    try {
      setLoading(true);
      const { data, error } = await supabase
        .from('profiles')
        .select('*')
        .eq('id', userId)
        .single();

      if (error) throw error;
      setProfile(data);
    } catch (error) {
      console.error('Error fetching profile:', error);
      toast({
        title: "Error",
        description: "Failed to load profile",
        variant: "destructive",
      });
    } finally {
      setLoading(false);
    }
  };

  const startChat = () => {
    if (!currentUser || !profile) return;
    navigate(`/chat/direct/${profile.id}`);
  };

  if (loading || !profile) {
    return <div className="min-h-screen bg-dark flex items-center justify-center">Loading...</div>;
  }

  const isOwnProfile = currentUser?.id === profile.id;

  return (
    <div className="min-h-screen bg-gradient-to-b from-dark to-dark-lighter">
      {/* Back Button */}
      <button 
        onClick={() => navigate(-1)} 
        className="absolute top-4 left-4 text-white p-2"
      >
        <ChevronLeft className="h-6 w-6" />
      </button>

      {/* Profile Header */}
      <div className="relative h-[70vh] bg-gradient-to-b from-transparent to-dark/90">
        {profile.avatar_url && (
          <img
            src={profile.avatar_url}
            alt={profile.full_name}
            className="w-full h-full object-cover absolute inset-0 -z-10"
          />
        )}
        
        <div className="absolute bottom-0 left-0 right-0 p-6 text-white">
          <h1 className="text-4xl font-bold mb-2">{profile.full_name}</h1>
          
          {(profile.city || profile.state) && (
            <div className="flex items-center text-gray-300 mb-4">
              <MapPin className="h-5 w-5 mr-1" />
              <span>
                {profile.city}
                {profile.state && `, ${profile.state}`}
              </span>
            </div>
          )}

          {/* Rating Stars */}
          <div className="flex items-center mb-6">
            {[1, 2, 3, 4, 5].map((star) => (
              <Star
                key={star}
                className={`h-6 w-6 ${star <= 3 ? 'text-yellow-400 fill-yellow-400' : 'text-gray-400'}`}
              />
            ))}
          </div>

          {/* Action Buttons */}
          {isOwnProfile ? (
            <Button 
              onClick={() => navigate('/registro')}
              className="w-full bg-cyan-500 hover:bg-cyan-600 text-xl py-6"
            >
              EDITAR PERFIL
            </Button>
          ) : (
            <Button 
              onClick={startChat}
              className="w-full bg-cyan-500 hover:bg-cyan-600 text-xl py-6"
            >
              INICIAR CONVERSA
            </Button>
          )}
        </div>
      </div>

      {/* Photo Gallery Section */}
      <div className="p-6">
        <h2 className="text-3xl font-bold text-white text-center mb-6">
          Galeria Fotos
        </h2>
        <PhotoGallery
          photos={[]}
          profileId={profile.id}
          onPhotosUpdate={() => {}}
        />
      </div>
    </div>
  );
}