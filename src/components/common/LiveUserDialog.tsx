import { useEffect, useState } from "react";
import { useNavigate } from "react-router-dom";
import { Dialog, DialogContent } from "@/components/ui/dialog";
import { Button } from "@/components/ui/button";
import { Eye, Heart, MessageCircle, User } from "lucide-react";

export interface LiveUser {
  id: string;
  user_id: string | null;
  full_name: string;
  username: string | null;
  avatar_url: string | null;
  city: string | null;
  state: string | null;
}

interface LiveUserDialogProps {
  user: LiveUser | null;
  onOpenChange: (open: boolean) => void;
}

export function LiveUserDialog({ user, onOpenChange }: LiveUserDialogProps) {
  const navigate = useNavigate();
  const [viewers, setViewers] = useState(0);
  const [likes, setLikes] = useState(0);

  useEffect(() => {
    if (!user) return;
    setViewers(12 + Math.floor(Math.random() * 180));
    setLikes(3 + Math.floor(Math.random() * 60));
    const t = setInterval(() => {
      setViewers((v) => Math.max(1, v + Math.floor(Math.random() * 7) - 3));
    }, 2500);
    return () => clearInterval(t);
  }, [user]);

  return (
    <Dialog open={!!user} onOpenChange={onOpenChange}>
      <DialogContent className="max-w-sm overflow-hidden border-white/10 bg-black/90 p-0">
        {user && (
          <div className="relative">
            <img
              src={user.avatar_url || "/placeholder.svg"}
              alt={`Transmissão ao vivo de ${user.full_name}`}
              className="h-[420px] w-full object-cover"
            />
            <div className="absolute inset-0 bg-gradient-to-t from-black/85 via-black/10 to-black/50" />

            <div className="absolute left-3 top-3 flex items-center gap-2">
              <span className="flex items-center gap-1.5 rounded-md bg-primary px-2 py-1 text-[10px] font-bold uppercase tracking-wide text-primary-foreground">
                <span className="h-1.5 w-1.5 animate-pulse rounded-full bg-white" /> ao vivo
              </span>
              <span className="flex items-center gap-1 rounded-md bg-black/60 px-2 py-1 text-[10px] font-semibold text-white/90">
                <Eye className="h-3 w-3" /> {viewers}
              </span>
            </div>

            <div className="absolute bottom-0 left-0 right-0 space-y-3 p-4">
              <div>
                <p className="text-base font-semibold text-white">
                  {user.username || user.full_name}
                </p>
                {(user.city || user.state) && (
                  <p className="text-xs text-white/70">
                    {[user.city, user.state].filter(Boolean).join(" - ")}
                  </p>
                )}
              </div>
              <div className="flex gap-2">
                <Button
                  size="sm"
                  className="flex-1 gap-1.5"
                  onClick={() => setLikes((l) => l + 1)}
                >
                  <Heart className="h-4 w-4" /> {likes}
                </Button>
                <Button
                  size="sm"
                  variant="secondary"
                  className="flex-1 gap-1.5"
                  onClick={() => {
                    onOpenChange(false);
                    if (user.user_id) navigate(`/chat/direct/${user.user_id}`);
                  }}
                >
                  <MessageCircle className="h-4 w-4" /> Conversar
                </Button>
                <Button
                  size="sm"
                  variant="outline"
                  className="gap-1.5"
                  onClick={() => {
                    onOpenChange(false);
                    if (user.user_id) navigate(`/perfil/${user.user_id}`);
                  }}
                >
                  <User className="h-4 w-4" />
                </Button>
              </div>
            </div>
          </div>
        )}
      </DialogContent>
    </Dialog>
  );
}
