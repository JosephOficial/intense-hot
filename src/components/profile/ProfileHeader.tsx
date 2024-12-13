import { MapPin, Settings } from "lucide-react";
import { useToast } from "@/components/ui/use-toast";
import { supabase } from "@/integrations/supabase/client";

interface ProfileHeaderProps {
  profile: {
    avatar_url: string | null;
    full_name: string;
    is_couple: boolean;
    partner_name: string | null;
    city: string | null;
    state: string | null;
    user_id: string;
  };
  isOwnProfile: boolean;
}

export function ProfileHeader({ profile, isOwnProfile }: ProfileHeaderProps) {
  const { toast } = useToast();

  const handleAvatarChange = async (event: React.ChangeEvent<HTMLInputElement>) => {
    try {
      const file = event.target.files?.[0];
      if (!file) return;

      // First, get the profile ID from the profiles table
      const { data: profileData, error: profileError } = await supabase
        .from('profiles')
        .select('id')
        .eq('user_id', profile.user_id)
        .single();

      if (profileError) throw profileError;

      const fileExt = file.name.split('.').pop();
      const filePath = `${profileData.id}/${crypto.randomUUID()}.${fileExt}`;

      const { error: uploadError } = await supabase.storage
        .from('user-content')
        .upload(filePath, file);

      if (uploadError) throw uploadError;

      const { data: { publicUrl } } = supabase.storage
        .from('user-content')
        .getPublicUrl(filePath);

      const { error: updateError } = await supabase
        .from('profiles')
        .update({ avatar_url: publicUrl })
        .eq('user_id', profile.user_id);

      if (updateError) throw updateError;

      toast({
        title: "Sucesso",
        description: "Foto de perfil atualizada com sucesso",
      });

      // Refresh the page to show the new avatar
      window.location.reload();
    } catch (error) {
      console.error('Error updating avatar:', error);
      toast({
        title: "Erro",
        description: "Falha ao atualizar foto de perfil",
        variant: "destructive",
      });
    }
  };
  
  return (
    <div className="relative h-[70vh]">
      <div className="absolute inset-0">
        {profile.avatar_url ? (
          <>
            <img
              src={profile.avatar_url}
              alt={profile.full_name}
              className="w-full h-full object-cover"
            />
            <div className="absolute inset-0 bg-gradient-to-b from-transparent via-black/40 to-black/80" />
            {isOwnProfile && (
              <label className="absolute top-4 right-4 cursor-pointer bg-black/50 p-2 rounded-full hover:bg-black/70 transition-colors">
                <input
                  type="file"
                  accept="image/*"
                  onChange={handleAvatarChange}
                  className="hidden"
                />
                <Settings className="h-6 w-6 text-white" />
              </label>
            )}
          </>
        ) : (
          <div className="absolute inset-0 bg-gradient-to-b from-dark-lighter to-dark">
            {isOwnProfile && (
              <label className="absolute top-4 right-4 cursor-pointer bg-black/50 p-2 rounded-full hover:bg-black/70 transition-colors">
                <input
                  type="file"
                  accept="image/*"
                  onChange={handleAvatarChange}
                  className="hidden"
                />
                <Settings className="h-6 w-6 text-white" />
              </label>
            )}
          </div>
        )}
      </div>
      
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
        </div>
      </div>
    </div>
  );
}