import { useEffect, useState } from "react";
import { useNavigate } from "react-router-dom";
import { useSupabaseClient, useUser } from "@supabase/auth-helpers-react";
import { Crown, MapPin } from "lucide-react";
import { BottomNav } from "@/components/BottomNav";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Avatar, AvatarFallback, AvatarImage } from "@/components/ui/avatar";
import { useToast } from "@/components/ui/use-toast";
import { Badge } from "@/components/ui/badge";

interface Profile {
  username: string;
  full_name: string;
  avatar_url: string;
  location?: string;
  status?: string;
  is_premium?: boolean;
}

export default function Profile() {
  const supabase = useSupabaseClient();
  const user = useUser();
  const navigate = useNavigate();
  const { toast } = useToast();
  const [loading, setLoading] = useState(true);
  const [profile, setProfile] = useState<Profile | null>(null);

  useEffect(() => {
    if (user) {
      getProfile();
    }
  }, [user]);

  const getProfile = async () => {
    try {
      setLoading(true);
      const { data, error } = await supabase
        .from('profiles')
        .select('*')
        .eq('id', user?.id)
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

  const handleLogout = async () => {
    await supabase.auth.signOut();
    navigate('/login');
  };

  if (loading) {
    return <div>Loading...</div>;
  }

  return (
    <div className="min-h-screen bg-dark pb-16">
      <div className="container max-w-md p-6">
        <div className="relative">
          <div className="flex items-center space-x-4">
            <Avatar className="h-24 w-24 border-4 border-primary">
              <AvatarImage src={profile?.avatar_url} />
              <AvatarFallback>
                {profile?.username?.[0]?.toUpperCase()}
              </AvatarFallback>
            </Avatar>
            <div className="flex-1">
              <div className="flex items-center space-x-2">
                <h1 className="text-2xl font-bold text-white">
                  {profile?.full_name}
                </h1>
                {profile?.is_premium && (
                  <Crown className="h-5 w-5 text-yellow-500" />
                )}
              </div>
              <div className="flex items-center space-x-1 text-gray-400">
                <MapPin className="h-4 w-4" />
                <span>{profile?.location || "Location not set"}</span>
              </div>
            </div>
          </div>
        </div>

        <div className="mt-8 space-y-6">
          <div className="grid grid-cols-2 gap-4">
            <div className="rounded-lg bg-dark-lighter p-4">
              <h3 className="text-sm font-medium text-gray-400">Status</h3>
              <p className="mt-1 text-lg font-semibold text-white">
                {profile?.status || "single"}
              </p>
            </div>
            <div className="rounded-lg bg-dark-lighter p-4">
              <h3 className="text-sm font-medium text-gray-400">Membro</h3>
              <div className="mt-1">
                <Badge variant="secondary" className="bg-primary text-white">
                  {profile?.is_premium ? "Premium" : "Free"}
                </Badge>
              </div>
            </div>
          </div>

          <div className="rounded-lg bg-dark-lighter p-4">
            <h3 className="text-lg font-medium text-white mb-4">
              Atividade Recente
            </h3>
            <p className="text-gray-400">
              Nenhuma atividade recente para mostrar.
            </p>
          </div>

          <Button onClick={handleLogout} variant="destructive" className="w-full">
            Logout
          </Button>
        </div>
      </div>
      <BottomNav />
    </div>
  );
}