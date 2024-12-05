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
    <div className="min-h-screen bg-dark">
      <Header title="Status" />
      
      <div className="mt-16 p-4">
        <h1 className="text-2xl font-bold text-white mb-6">Status</h1>
        
        <div className="flex gap-4 overflow-x-auto pb-4 snap-x snap-mandatory">
          {/* Add Status Button */}
          <div className="snap-start shrink-0 w-32 aspect-[9/16] rounded-2xl bg-dark-lighter border border-gray-800 flex flex-col items-center justify-center">
            <div className="relative mb-2">
              <div className="w-14 h-14 rounded-full bg-dark-lighter border-2 border-gray-700 overflow-hidden">
                <div className="w-full h-full flex items-center justify-center">
                  <PlusCircle className="w-8 h-8 text-gray-400" />
                </div>
              </div>
            </div>
            <span className="text-sm text-gray-400">Adicionar status</span>
          </div>

          {/* Status Items */}
          {profiles.map((profile) => (
            <div
              key={profile.id}
              className="snap-start shrink-0 w-32 aspect-[9/16] rounded-2xl overflow-hidden relative group"
            >
              <img
                src={profile.avatar_url || "/placeholder.svg"}
                alt={profile.full_name}
                className="w-full h-full object-cover"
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

      <BottomNav />
    </div>
  );
}