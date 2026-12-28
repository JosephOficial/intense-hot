import { useState, useEffect, useCallback } from "react";
import { useNavigate } from "react-router-dom";
import { useUser } from "@supabase/auth-helpers-react";
import { supabase } from "@/integrations/supabase/client";
import { Header } from "@/components/Header";
import { BottomNav } from "@/components/BottomNav";
import { Button } from "@/components/ui/button";
import { Heart, X, MessageCircle, MapPin, RefreshCw } from "lucide-react";
import { MatchDialog } from "@/components/match/MatchDialog";
import { useUserProfile } from "@/contexts/UserProfileContext";
import { motion, AnimatePresence } from "framer-motion";

interface MatchProfile {
  id: string;
  user_id: string;
  full_name: string;
  age: number;
  city: string;
  state: string;
  avatar_url: string | null;
  bio: string | null;
  is_couple: boolean;
  partner_name: string | null;
}

export default function Match() {
  const navigate = useNavigate();
  const user = useUser();
  const { profile: me } = useUserProfile();
  const [profiles, setProfiles] = useState<MatchProfile[]>([]);
  const [currentIndex, setCurrentIndex] = useState(0);
  const [loading, setLoading] = useState(true);
  const [direction, setDirection] = useState<"left" | "right" | null>(null);
  const [matched, setMatched] = useState<MatchProfile | null>(null);

  const fetchProfiles = useCallback(async () => {
    if (!user) return;
    setLoading(true);

    try {
      // Get profiles the user already liked/disliked
      const { data: existingLikes } = await supabase
        .from("profile_likes")
        .select("profile_id")
        .eq("user_id", user.id);

      const excludeIds = existingLikes?.map(l => l.profile_id) || [];

      // Get own profile id
      const { data: ownProfile } = await supabase
        .from("profiles")
        .select("id")
        .eq("user_id", user.id)
        .single();

      if (ownProfile) excludeIds.push(ownProfile.id);

      let query = supabase
        .from("profiles")
        .select("id, user_id, full_name, age, city, state, avatar_url, bio, is_couple, partner_name")
        .not("avatar_url", "is", null)
        .order("created_at", { ascending: false })
        .limit(50);

      if (excludeIds.length > 0) {
        query = query.not("id", "in", `(${excludeIds.join(",")})`);
      }

      const { data, error } = await query;

      if (error) throw error;

      // Shuffle
      const shuffled = (data || []).sort(() => Math.random() - 0.5);
      setProfiles(shuffled);
      setCurrentIndex(0);
    } catch (err) {
      console.error("Error fetching match profiles:", err);
    } finally {
      setLoading(false);
    }
  }, [user]);

  useEffect(() => {
    fetchProfiles();
  }, [fetchProfiles]);

  const currentProfile = profiles[currentIndex];

  const handleSwipe = async (liked: boolean) => {
    if (!currentProfile || !user || direction) return;

    setDirection(liked ? "right" : "left");

    try {
      // Save like/dislike
      await supabase.from("profile_likes").upsert({
        user_id: user.id,
        profile_id: currentProfile.id,
        is_like: liked,
      }, { onConflict: "user_id,profile_id" });

      if (liked) {
        // Check if mutual like
        const { data: mutualLike } = await supabase
          .from("profile_likes")
          .select("id")
          .eq("user_id", currentProfile.user_id)
          .eq("profile_id", (await supabase.from("profiles").select("id").eq("user_id", user.id).single()).data?.id || "")
          .eq("is_like", true)
          .maybeSingle();

        if (mutualLike) setMatched(currentProfile);
      }
    } catch (err) {
      console.error("Error saving swipe:", err);
    }

    setTimeout(() => {
      setDirection(null);
      setCurrentIndex(prev => prev + 1);
    }, 300);
  };

  const handleChat = () => {
    if (currentProfile) {
      navigate(`/direct/${currentProfile.user_id}`);
    }
  };

  const noMoreProfiles = !loading && !currentProfile;

  return (
    <div className="min-h-screen bg-dark flex flex-col">
      <Header title="Match" />

      <div className="flex-1 flex flex-col items-center justify-center pt-16 pb-20 px-4">
        {loading ? (
          <div className="text-muted-foreground">Carregando perfis...</div>
        ) : noMoreProfiles ? (
          <div className="text-center space-y-4">
            <p className="text-muted-foreground text-lg">Você já viu todos os perfis por enquanto</p>
            <Button onClick={fetchProfiles} variant="outline" className="gap-2">
              <RefreshCw className="h-4 w-4" />
              Procurar novos perfis
            </Button>
          </div>
        ) : currentProfile ? (
          <>
            {/* Card */}
            <AnimatePresence mode="wait">
              <motion.div
                key={currentProfile.id}
                initial={{ scale: 0.95, opacity: 0 }}
                animate={{
                  scale: 1,
                  opacity: 1,
                  x: direction === "left" ? -300 : direction === "right" ? 300 : 0,
                  rotate: direction === "left" ? -15 : direction === "right" ? 15 : 0,
                }}
                exit={{ scale: 0.8, opacity: 0 }}
                transition={{ duration: 0.3 }}
                className="relative w-full max-w-sm aspect-[3/4] rounded-2xl overflow-hidden shadow-2xl"
              >
                {/* Photo */}
                {currentProfile.avatar_url ? (
                  <img
                    src={currentProfile.avatar_url}
                    alt={currentProfile.full_name}
                    className="w-full h-full object-cover"
                  />
                ) : (
                  <div className="w-full h-full bg-muted flex items-center justify-center">
                    <span className="text-6xl font-bold text-muted-foreground">
                      {currentProfile.full_name?.[0]?.toUpperCase() || "?"}
                    </span>
                  </div>
                )}

                {/* Gradient overlay */}
                <div className="absolute inset-0 bg-gradient-to-t from-black/80 via-transparent to-transparent" />

                {/* Info */}
                <div className="absolute bottom-0 left-0 right-0 p-5 space-y-1">
                  <div className="flex items-center gap-2">
                    <h2 className="text-2xl font-bold text-white">
                      {currentProfile.full_name}
                      {currentProfile.is_couple && currentProfile.partner_name && (
                        <span className="text-lg font-normal text-gray-300"> & {currentProfile.partner_name}</span>
                      )}
                    </h2>
                    <span className="text-xl text-gray-300">{currentProfile.age}</span>
                  </div>

                  <div className="flex items-center text-gray-300 text-sm">
                    <MapPin className="h-3.5 w-3.5 mr-1" />
                    {currentProfile.city}, {currentProfile.state}
                  </div>

                  {currentProfile.bio && (
                    <p className="text-sm text-gray-400 line-clamp-2 mt-1">{currentProfile.bio}</p>
                  )}
                </div>

                {/* Swipe indicators */}
                {direction === "right" && (
                  <div className="absolute top-8 left-6 border-4 border-green-500 text-green-500 px-4 py-2 rounded-xl text-3xl font-black -rotate-12">
                    CURTI
                  </div>
                )}
                {direction === "left" && (
                  <div className="absolute top-8 right-6 border-4 border-red-500 text-red-500 px-4 py-2 rounded-xl text-3xl font-black rotate-12">
                    PASSO
                  </div>
                )}
              </motion.div>
            </AnimatePresence>

            {/* Counter */}
            <p className="text-xs text-muted-foreground mt-3">
              {currentIndex + 1} / {profiles.length}
            </p>

            {/* Action buttons */}
            <div className="flex items-center gap-6 mt-6">
              <button
                onClick={() => handleSwipe(false)}
                aria-label="Passar"
                className="w-16 h-16 rounded-full bg-card border-2 border-red-500/50 flex items-center justify-center shadow-lg hover:scale-110 transition-transform active:scale-95"
              >
                <X className="h-8 w-8 text-red-500" />
              </button>

              <button
                onClick={handleChat}
                aria-label="Mandar mensagem"
                className="w-12 h-12 rounded-full bg-card border-2 border-blue-500/50 flex items-center justify-center shadow-lg hover:scale-110 transition-transform active:scale-95"
              >
                <MessageCircle className="h-6 w-6 text-blue-500" />
              </button>

              <button
                onClick={() => handleSwipe(true)}
                aria-label="Curtir"
                className="w-16 h-16 rounded-full bg-card border-2 border-green-500/50 flex items-center justify-center shadow-lg hover:scale-110 transition-transform active:scale-95"
              >
                <Heart className="h-8 w-8 text-green-500" />
              </button>
            </div>
          </>
        ) : null}
      </div>

      <MatchDialog
        me={me}
        other={matched}
        onChat={() => matched && navigate(`/direct/${matched.user_id}`)}
        onClose={() => setMatched(null)}
      />
      <BottomNav />
    </div>
  );
}
