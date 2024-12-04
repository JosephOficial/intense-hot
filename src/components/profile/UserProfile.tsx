import { useState, useEffect } from "react";
import { useParams, useNavigate } from "react-router-dom";
import { useUser } from "@supabase/auth-helpers-react";
import { ChevronLeft, MapPin, Star } from "lucide-react";
import { Button } from "@/components/ui/button";
import { useToast } from "@/components/ui/use-toast";
import { supabase } from "@/integrations/supabase/client";
import { PhotoGallery } from "./PhotoGallery";
import { StatusCards } from "./StatusCards";

export function UserProfile() {
  const { userId } = useParams();
  const navigate = useNavigate();
  const { toast } = useToast();
  const currentUser = useUser();
  const [profile, setProfile] = useState<any>(null);
  const [photos, setPhotos] = useState([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    if (userId) {
      getProfile();
      getPhotos();
    }
  }, [userId]);

  const getProfile = async () => {
    try {
      setLoading(true);
      const { data, error } = await supabase
        .from('profiles')
        .select('*')
        .eq('user_id', userId)  // Changed from id to user_id
        .single();

      if (error) throw error;
      if (data) setProfile(data);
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

  const getPhotos = async () => {
    try {
      if (!userId) return;
      
      const { data, error } = await supabase
        .from('gallery_photos')
        .select('*')
        .eq('profile_id', userId)
        .order('created_at', { ascending: true });

      if (error) throw error;
      setPhotos(data || []);
    } catch (error) {
      console.error('Error fetching photos:', error);
      toast({
        title: "Error",
        description: "Failed to load photos",
        variant: "destructive",
      });
    }
  };

  const startChat = () => {
    if (!currentUser || !profile) return;
    navigate(`/chat/direct/${profile.id}`);
  };

  if (loading || !profile) {
    return <div className="min-h-screen bg-dark flex items-center justify-center">Loading...</div>;
  }

  const isOwnProfile = currentUser?.id === profile.user_id;  // Changed from profile.id

  return (
    <div className="min-h-screen bg-gradient-to-b from-dark to-dark-lighter">
      {/* Back Button */}
      <button 
        onClick={() => navigate(-1)} 
        className="absolute top-6 left-6 text-white p-2 z-10"
      >
        <ChevronLeft className="h-8 w-8" />
      </button>

      {/* Profile Header */}
      <div className="relative h-[60vh]">
        {profile.avatar_url ? (
          <div className="absolute inset-0">
            <img
              src={profile.avatar_url}
              alt={profile.full_name}
              className="w-full h-full object-cover"
            />
            <div className="absolute inset-0 bg-gradient-to-b from-transparent via-dark/50 to-dark" />
          </div>
        ) : (
          <div className="absolute inset-0 bg-gradient-to-b from-dark-lighter to-dark" />
        )}
        
        <div className="absolute bottom-0 left-0 right-0 p-6 text-white">
          <div className="flex justify-between items-end">
            <div>
              <h1 className="text-5xl font-bold mb-2">{profile.full_name}</h1>
              {profile.is_couple && profile.partner_name && (
                <h2 className="text-2xl text-gray-200 mb-2">& {profile.partner_name}</h2>
              )}
              
              <div className="flex items-center text-gray-200 mb-4">
                <MapPin className="h-5 w-5 mr-1" />
                <span>
                  {profile.city}
                  {profile.state && `, ${profile.state}`}
                </span>
              </div>
            </div>

            {isOwnProfile && (
              <Button 
                onClick={() => navigate('/registro')}
                className="bg-cyan-500 hover:bg-cyan-600 text-white px-6"
              >
                EDITAR PERFIL
              </Button>
            )}
          </div>

          {/* Action Button */}
          {!isOwnProfile && (
            <div className="mt-6 space-y-4">
              <Button 
                onClick={startChat}
                className="w-full bg-gradient-to-r from-cyan-500 to-cyan-600 hover:from-cyan-600 hover:to-cyan-700 text-white py-6 text-xl rounded-xl shadow-lg"
              >
                INICIAR CONVERSA
              </Button>
              
              <div className="flex justify-center space-x-2">
                {[1, 2, 3, 4, 5].map((star) => (
                  <Star
                    key={star}
                    className={`h-8 w-8 ${
                      star <= 3 
                        ? 'text-yellow-400 fill-yellow-400' 
                        : 'text-gray-400'
                    }`}
                  />
                ))}
              </div>
            </div>
          )}
        </div>
      </div>

      {/* Status Cards */}
      <StatusCards profile={profile} />

      {/* Photo Gallery Section */}
      <div className="p-6">
        <div className="bg-dark-lighter rounded-xl p-4">
          <h2 className="text-3xl font-bold text-white text-center mb-6">
            Galeria Fotos
          </h2>
          <PhotoGallery
            photos={photos}
            profileId={userId || ""}
            onPhotosUpdate={getPhotos}
          />
        </div>
      </div>
    </div>
  );
}