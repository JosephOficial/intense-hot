import { useEffect, useState } from "react";
import { useNavigate, useParams } from "react-router-dom";
import { supabase } from "@/integrations/supabase/client";
import { LiveUserDialog, type LiveUser } from "@/components/common/LiveUserDialog";
import { LoadingSpinner } from "@/components/common/LoadingSpinner";

export default function LivePage() {
  const { userId } = useParams();
  const navigate = useNavigate();
  const [user, setUser] = useState<LiveUser | null>(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    let active = true;
    (async () => {
      if (!userId) return;
      const { data } = await supabase
        .from("profiles")
        .select("id, user_id, full_name, username, avatar_url, city, state")
        .eq("user_id", userId)
        .maybeSingle();
      if (!active) return;
      setUser((data as LiveUser) ?? null);
      setLoading(false);
    })();
    return () => {
      active = false;
    };
  }, [userId]);

  if (loading) {
    return (
      <div className="flex min-h-screen items-center justify-center bg-black">
        <LoadingSpinner />
      </div>
    );
  }

  if (!user) {
    return (
      <div className="flex min-h-screen flex-col items-center justify-center gap-3 bg-black text-white">
        <p className="text-sm text-white/70">Esta live não está mais disponível.</p>
        <button
          onClick={() => navigate("/")}
          className="rounded-full bg-primary px-4 py-2 text-sm font-semibold text-primary-foreground"
        >
          Voltar ao início
        </button>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-black">
      <LiveUserDialog user={user} onOpenChange={(open) => !open && navigate("/")} />
    </div>
  );
}
