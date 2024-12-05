import { useEffect, useState } from "react";
import { useSupabaseClient } from "@supabase/auth-helpers-react";
import { BottomNav } from "@/components/BottomNav";
import { Header } from "@/components/Header";
import { Profile } from "@/components/profile/types";
import { Dialog, DialogContent } from "@/components/ui/dialog";
import { X } from "lucide-react";

export default function Status() {
  const supabase = useSupabaseClient();
  const [profiles, setProfiles] = useState<Profile[]>([]);
  const [selectedProfile, setSelectedProfile] = useState<Profile | null>(null);

  useEffect(() => {
    fetchRecentProfiles();

    const channel = supabase
      .channel('public:profiles')
      .on(
        'postgres_changes',
        {
          event: 'INSERT',
          schema: 'public',
          table: 'profiles',
        },
        (payload) => {
          const newProfile = payload.new as Profile;
          setProfiles((current) => {
            const updatedProfiles = [newProfile, ...current];
            return updatedProfiles.slice(0, 3);
          });
        }
      )
      .subscribe();

    return () => {
      supabase.removeChannel(channel);
    };
  }, [supabase]);

  const fetchRecentProfiles = async () => {
    const { data, error } = await supabase
      .from('profiles')
      .select('*')
      .order('created_at', { ascending: false })
      .limit(3);

    if (!error && data) {
      setProfiles(data);
    }
  };

  return (
    <div className="min-h-screen bg-dark">
      <Header title="Status" />
      
      <div className="mt-16 p-4">
        <h1 className="text-2xl font-bold text-white mb-6">Status</h1>
        
        <div className="grid grid-cols-3 gap-4">
          {profiles.map((profile) => (
            <div
              key={profile.id}
              className="aspect-[9/16] rounded-2xl overflow-hidden relative group cursor-pointer"
              onClick={() => setSelectedProfile(profile)}
            >
              <img
                src={profile.avatar_url || "/placeholder.svg"}
                alt={profile.full_name}
                className="w-full h-full object-cover transition-transform duration-300 group-hover:scale-105"
              />
              <div className="absolute inset-0 bg-gradient-to-b from-black/40 via-transparent to-black/80">
                <div className="absolute top-2 left-2">
                  <div className="w-14 h-14 rounded-full border-2 border-primary overflow-hidden">
                    <img
                      src={profile.avatar_url || "/placeholder.svg"}
                      alt={profile.full_name}
                      className="w-full h-full object-cover"
                    />
                  </div>
                </div>
                <div className="absolute bottom-4 left-2 right-2">
                  <p className="text-white text-sm font-medium leading-tight">
                    {profile.full_name}
                  </p>
                  <p className="text-gray-300 text-xs mt-0.5">
                    {new Date(profile.created_at).toLocaleTimeString()}
                  </p>
                </div>
              </div>
            </div>
          ))}
        </div>
      </div>

      <Dialog open={!!selectedProfile} onOpenChange={() => setSelectedProfile(null)}>
        <DialogContent className="max-w-3xl p-0 overflow-hidden bg-transparent border-none">
          <button
            onClick={() => setSelectedProfile(null)}
            className="absolute top-2 right-2 z-50 rounded-full bg-black/50 p-2 text-white hover:bg-black/70 transition-colors"
          >
            <X className="h-6 w-6" />
          </button>
          {selectedProfile && (
            <img
              src={selectedProfile.avatar_url || "/placeholder.svg"}
              alt={selectedProfile.full_name}
              className="w-full h-full object-contain rounded-lg"
            />
          )}
        </DialogContent>
      </Dialog>

      <BottomNav />
    </div>
  );
}