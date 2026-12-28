import { useState, useEffect, useMemo } from "react";
import { useNavigate } from "react-router-dom";
import { useUser } from "@supabase/auth-helpers-react";
import { supabase } from "@/integrations/supabase/client";
import { BottomNav } from "@/components/BottomNav";
import { Header } from "@/components/Header";
import { Edit3 } from "lucide-react";
import { motion } from "framer-motion";

interface RadarUser {
  id: string;
  user_id: string;
  full_name: string;
  avatar_url: string | null;
  angle: number;
  ring: number; // distância do centro, em anéis
}

const MAX_ON_RADAR = 8;

export default function Radar() {
  const navigate = useNavigate();
  const user = useUser();
  const [users, setUsers] = useState<RadarUser[]>([]);
  const [statusText, setStatusText] = useState(() => {
    return localStorage.getItem("radar_status_text") || "ESTOU NA ACADEMIA 🏋️\nAlguém aqui?";
  });
  const [editing, setEditing] = useState(false);

  // Persist status text whenever it changes
  useEffect(() => {
    localStorage.setItem("radar_status_text", statusText);
  }, [statusText]);

  useEffect(() => {
    const fetchUsers = async () => {
      if (!user) return;
      const { data } = await supabase
        .from('profiles')
        .select('id, user_id, full_name, avatar_url')
        .not('avatar_url', 'is', null)
        .neq('user_id', user.id)
        .limit(20);

      if (data) {
        // Espalha nos dois anéis de fora, sem cobrir o centro nem uns aos outros
        const shown = Math.min(data.length, MAX_ON_RADAR);
        const mapped: RadarUser[] = data.map((p, i) => ({
          ...p,
          angle: (360 / Math.max(shown, 1)) * i + Math.random() * 10 - 5,
          ring: 2 + (i % 2) * 0.8,
        }));
        setUsers(mapped);
      }
    };
    fetchUsers();
  }, [user]);

  // Generate heart particles at fixed positions
  const hearts = useMemo(() => {
    return Array.from({ length: 10 }, (_, i) => ({
      id: i,
      angle: (360 / 10) * i + Math.random() * 15,
      ring: 1 + Math.random() * 2.5,
      delay: Math.random() * 3,
      size: 12 + Math.random() * 10,
    }));
  }, []);

  const radarSize = 320;
  const center = radarSize / 2;

  return (
    <div className="min-h-screen bg-[hsl(260,40%,15%)] flex flex-col">
      <Header title="Radar" />

      <div className="flex-1 flex flex-col items-center pt-24 pb-20 px-4">
        {/* Status text */}
        <div className="text-center mb-6 relative">
          {editing ? (
            <textarea
              value={statusText}
              onChange={(e) => setStatusText(e.target.value)}
              onBlur={() => setEditing(false)}
              autoFocus
              className="bg-transparent text-white text-center text-lg font-bold border border-primary/50 rounded-lg p-2 w-64 resize-none"
              rows={2}
            />
          ) : (
            <div className="flex items-start gap-2 justify-center">
              <h2 className="text-white text-lg font-bold whitespace-pre-line"
                style={{ color: 'hsl(330, 80%, 65%)' }}>
                {statusText}
              </h2>
              <button onClick={() => setEditing(true)} className="mt-1">
                <Edit3 className="h-5 w-5" style={{ color: 'hsl(330, 80%, 65%)' }} />
              </button>
            </div>
          )}
        </div>

        {/* Radar */}
        <div
          className="relative"
          style={{ width: radarSize, height: radarSize }}
        >
          {/* Radar rings */}
          {[1, 2, 3].map(ring => (
            <div
              key={ring}
              className="absolute rounded-full border"
              style={{
                width: (radarSize / 3) * ring,
                height: (radarSize / 3) * ring,
                top: center - ((radarSize / 3) * ring) / 2,
                left: center - ((radarSize / 3) * ring) / 2,
                borderColor: 'hsla(260, 50%, 50%, 0.3)',
              }}
            />
          ))}

          {/* Scanning line */}
          <motion.div
            className="absolute origin-bottom"
            style={{
              width: 2,
              height: radarSize / 2,
              top: 0,
              left: center - 1,
              background: 'linear-gradient(to top, hsla(330, 80%, 60%, 0.6), transparent)',
              transformOrigin: 'bottom center',
            }}
            animate={{ rotate: 360 }}
            transition={{ duration: 4, repeat: Infinity, ease: 'linear' }}
          />

          {/* Center "YOU" */}
          <div
            className="absolute flex items-center justify-center rounded-full text-white text-xs font-bold"
            style={{
              width: 52,
              height: 52,
              top: center - 26,
              left: center - 26,
              background: 'hsla(260, 40%, 30%, 0.8)',
              border: '2px solid hsla(260, 50%, 50%, 0.5)',
            }}
          >
            VOCÊ
          </div>

          {/* Pessoas no radar */}
          {users.slice(0, MAX_ON_RADAR).map((u, i) => {
            const radius = (radarSize / 6) * u.ring;
            const rad = (u.angle * Math.PI) / 180;
            return (
              <motion.button
                key={u.id}
                type="button"
                onClick={() => navigate(`/perfil/${u.user_id}`)}
                aria-label={`Ver perfil de ${u.full_name}`}
                className="absolute z-10 h-11 w-11 overflow-hidden rounded-full border-2 shadow-lg"
                style={{
                  left: center + Math.cos(rad) * radius - 22,
                  top: center + Math.sin(rad) * radius - 22,
                  borderColor: 'hsl(330, 80%, 60%)',
                }}
                initial={{ opacity: 0, scale: 0 }}
                animate={{ opacity: 1, scale: 1 }}
                transition={{ delay: i * 0.12 }}
              >
                <img src={u.avatar_url || undefined} alt="" className="h-full w-full object-cover" />
              </motion.button>
            );
          })}

          {/* Heart particles */}
          {hearts.map(heart => {
            const radius = (radarSize / 6) * heart.ring;
            const rad = (heart.angle * Math.PI) / 180;
            const x = center + Math.cos(rad) * radius - heart.size / 2;
            const y = center + Math.sin(rad) * radius - heart.size / 2;
            return (
              <motion.div
                key={heart.id}
                className="absolute"
                style={{ left: x, top: y, fontSize: heart.size }}
                animate={{
                  scale: [1, 1.3, 1],
                  opacity: [0.5, 1, 0.5],
                }}
                transition={{
                  duration: 2,
                  repeat: Infinity,
                  delay: heart.delay,
                }}
              >
                💗
              </motion.div>
            );
          })}
        </div>

        {/* User avatars at bottom */}
        <div className="flex items-end justify-center gap-3 mt-8 flex-wrap px-2 max-w-sm">
          {users.slice(0, 8).map((u, i) => (
            <motion.button
              key={u.id}
              onClick={() => navigate(`/perfil/${u.user_id}`)}
              className="flex flex-col items-center gap-1"
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ delay: i * 0.1 }}
            >
              <div className="w-14 h-14 rounded-full overflow-hidden border-2 shadow-lg"
                style={{ borderColor: 'hsl(330, 80%, 60%)' }}>
                {u.avatar_url ? (
                  <img src={u.avatar_url} alt={u.full_name} className="w-full h-full object-cover" />
                ) : (
                  <div className="w-full h-full bg-muted flex items-center justify-center text-white font-bold">
                    {u.full_name?.[0]?.toUpperCase() || '?'}
                  </div>
                )}
              </div>
              <span className="text-[10px] text-gray-300 truncate max-w-[60px]">{u.full_name.split(' ')[0]}</span>
            </motion.button>
          ))}
        </div>
      </div>

      <BottomNav />
    </div>
  );
}
