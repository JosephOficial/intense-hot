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
  const [photos, setPhotos] = useState([]);
  const [loading, setLoading] = useState(true);
  const [rating, setRating] = useState(0);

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
        .eq('user_id', userId)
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
    navigate(`/chat/direct/${profile.user_id}`);
  };

  if (loading) {
    return (
      <div className="min-h-screen bg-dark flex items-center justify-center">
        <div className="animate-spin rounded-full h-8 w-8 border-b-2 border-primary"></div>
      </div>
    );
  }

  if (!profile) {
    return (
      <div className="min-h-screen bg-dark flex flex-col items-center justify-center text-white space-y-4">
        <p className="text-xl">Perfil não encontrado</p>
        <Button onClick={() => navigate('/registro')} variant="default">
          Criar Perfil
        </Button>
      </div>
    );
  }

  const isOwnProfile = currentUser?.id === profile.user_id;

  return (
    <div className="min-h-screen bg-gradient-to-b from-dark to-dark-lighter">
      <div className="relative min-h-[60vh]">
        {/* Profile Image Background */}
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

        {/* Back Button */}
        <button 
          onClick={() => navigate(-1)}
          className="absolute top-4 left-4 z-10 text-white p-2 hover:bg-white/10 rounded-full transition-colors"
        >
          <ChevronLeft className="h-6 w-6" />
        </button>

        {/* Profile Content */}
        <div className="absolute bottom-0 left-0 right-0 p-6 text-white">
          <div className="space-y-4">
            <div>
              <h1 className="text-4xl font-bold mb-2">{profile.full_name}</h1>
              <div className="flex items-center text-gray-200">
                <MapPin className="h-5 w-5 mr-2" />
                <span>
                  {profile.city}
                  {profile.state && `, ${profile.state}`}
                </span>
              </div>
            </div>

            {isOwnProfile ? (
              <Button 
                onClick={() => navigate('/registro')}
                className="bg-cyan-500 hover:bg-cyan-600 text-white px-6"
              >
                EDITAR PERFIL
              </Button>
            ) : (
              <div className="space-y-4">
                <Button 
                  onClick={startChat}
                  className="w-full bg-gradient-to-r from-cyan-500 to-cyan-600 hover:from-cyan-600 hover:to-cyan-700 text-white py-6 text-xl rounded-xl shadow-lg"
                >
                  INICIAR CONVERSA
                </Button>
                
                <div className="flex justify-center space-x-2 bg-dark-lighter/80 rounded-xl p-4">
                  {[1, 2, 3, 4, 5].map((star) => (
                    <Star
                      key={star}
                      onClick={() => setRating(star)}
                      className={`h-8 w-8 cursor-pointer transition-colors ${
                        star <= rating 
                          ? 'text-yellow-400 fill-yellow-400' 
                          : 'text-gray-400 hover:text-yellow-400'
                      }`}
                    />
                  ))}
                </div>
              </div>
            )}
          </div>
        </div>
      </div>

      {/* Photo Gallery Section */}
      <div className="p-6">
        <div className="bg-dark-lighter/80 backdrop-blur-sm rounded-xl p-6">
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