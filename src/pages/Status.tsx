import { useEffect, useState } from "react";
import { useSupabaseClient } from "@supabase/auth-helpers-react";
import { BottomNav } from "@/components/BottomNav";
import { Header } from "@/components/Header";
import { Profile } from "@/components/profile/types";
import { PlusCircle } from "lucide-react";

export default function Status() {
  const supabase = useSupabaseClient();
  const [profiles, setProfiles] = useState<Profile[]>([]);

  useEffect(() => {
    // Fetch initial profiles
    fetchRecentProfiles();

    // Subscribe to realtime updates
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
          setProfiles((current) => [newProfile, ...current]);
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
      .limit(20);

    if (!error && data) {
      setProfiles(data);
    }
  };

  return (
    <div className="min-h-screen bg-dark pb-16">
      <Header title="Status" />
      
      <div className="mt-16 p-4">
        <h1 className="text-2xl font-bold text-white mb-6">Status</h1>
        
        <div className="grid grid-cols-2 gap-4">
          {/* Add Status Button */}
          <div className="aspect-square rounded-xl bg-dark-lighter border border-gray-800 flex items-center justify-center">
            <button className="flex flex-col items-center space-y-2 text-gray-400 hover:text-primary transition-colors">
              <PlusCircle className="w-8 h-8" />
              <span className="text-sm">Adicionar status</span>
            </button>
          </div>

          {/* Status Items */}
          {profiles.map((profile) => (
            <div
              key={profile.id}
              className="aspect-square rounded-xl overflow-hidden relative group"
            >
              <img
                src={profile.avatar_url || "/placeholder.svg"}
                alt={profile.full_name}
                className="w-full h-full object-cover"
              />
              <div className="absolute inset-0 bg-gradient-to-t from-black/80 to-transparent opacity-0 group-hover:opacity-100 transition-opacity">
                <div className="absolute bottom-0 left-0 right-0 p-3">
                  <p className="text-white text-sm truncate">{profile.full_name}</p>
                </div>
              </div>
              <div className="absolute top-2 left-2 w-8 h-8 rounded-full border-2 border-primary overflow-hidden">
                <img
                  src={profile.avatar_url || "/placeholder.svg"}
                  alt={profile.full_name}
                  className="w-full h-full object-cover"
                />
              </div>
            </div>
          ))}
        </div>
      </div>

      <BottomNav />
    </div>
  );
}