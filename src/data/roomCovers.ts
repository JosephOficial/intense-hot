import casais from "@/assets/streamer-demo-rooftop.jpg";
import videos from "@/assets/streamer-demo-backstage.jpg";

const photo = (id: string) => `https://images.unsplash.com/photo-${id}?auto=format&fit=crop&w=800&q=80`;

/** Capas das salas, usadas na lista, no topo da conversa e no encaminhar. */
export const ROOM_COVERS = {
  geralSP: photo("1605810230434-7631ac76ec81"),
  geralRJ: photo("1533174072545-7a4b6ad7a6c3"),
  geralMG: photo("1492684223066-81342ee5ff30"),
  casais,
  meninas: photo("1529333166437-7750a6dd5a70"),
  videos,
};
