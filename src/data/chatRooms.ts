import { ROOM_COVERS } from "./roomCovers";

// Dados base das salas - definidos fora do componente para manter referência estável
export const BASE_CHAT_ROOMS = [
  {
    id: "1",
    name: "SÃO PAULO",
    description: "Encontre sua companhia",
    image: "https://images.unsplash.com/photo-1554168848-228452c09d60?auto=format&fit=crop&q=80&w=2832",
    activeUsers: 1795,
    members: Array(7).fill({ avatar: "https://i.pravatar.cc/150?img=" }).map((m, i) => ({
      avatar: m.avatar + (i + 1)
    })),
    groups: [
      { 
        id: "1", 
        name: "GERAL", 
        members: 450,
        image: ROOM_COVERS.geralSP,
        isHot: true 
      },
      { 
        id: "2", 
        name: "CASAIS VERIFICADOS ✅", 
        members: 380,
        image: ROOM_COVERS.casais,
        isHot: true 
      },
      { 
        id: "3", 
        name: "SÓ AS MENINAS 🎉", 
        members: 290,
        image: ROOM_COVERS.meninas
      },
      { 
        id: "4", 
        name: "HOT VIDEOS", 
        members: 375,
        image: ROOM_COVERS.videos
      },
    ]
  },
  {
    id: "2",
    name: "RIO DE JANEIRO",
    description: "A festa não pode parar",
    image: "https://images.unsplash.com/photo-1483729558449-99ef09a8c325?auto=format&fit=crop&q=80&w=2070",
    activeUsers: 499,
    members: Array(7).fill({ avatar: "https://i.pravatar.cc/150?img=" }).map((m, i) => ({
      avatar: m.avatar + (i + 8)
    })),
    groups: [
      { 
        id: "6", 
        name: "GERAL", 
        members: 250, 
        lastMessage: "Bora!",
        image: ROOM_COVERS.geralRJ
      },
      { 
        id: "7", 
        name: "CASAIS VERIFICADOS ✅", 
        members: 180, 
        lastMessage: "Qual a boa?",
        image: ROOM_COVERS.casais
      },
      { 
        id: "8", 
        name: "SÓ AS MENINAS", 
        members: 220, 
        lastMessage: "To indo",
        image: ROOM_COVERS.meninas
      },
      { 
        id: "9", 
        name: "HOT VIDEOS", 
        members: 190, 
        lastMessage: "Happy hour?",
        image: ROOM_COVERS.videos
      },
    ]
  },
  {
    id: "3",
    name: "MINAS GERAIS",
    description: "Encontros e amizades",
    image: "https://images.unsplash.com/photo-1599768793949-2da217e9f093?auto=format&fit=crop&q=80&w=2070",
    activeUsers: 1948,
    members: Array(7).fill({ avatar: "https://i.pravatar.cc/150?img=" }).map((m, i) => ({
      avatar: m.avatar + (i + 15)
    })),
    groups: [
      { 
        id: "11", 
        name: "GERAL", 
        members: 420, 
        lastMessage: "Oi meninas!",
        image: ROOM_COVERS.geralMG
      },
      { 
        id: "12", 
        name: "CASAIS VERIFICADOS ✅", 
        members: 380, 
        lastMessage: "Vamos marcar?",
        image: ROOM_COVERS.casais
      },
      { 
        id: "13", 
        name: "SÓ AS MENINAS", 
        members: 350, 
        lastMessage: "Próxima parada:",
        image: ROOM_COVERS.meninas
      },
      { 
        id: "14", 
        name: "HOT VIDEO", 
        members: 450, 
        lastMessage: "Alguém online?",
        image: ROOM_COVERS.videos
      },
    ]
  }
];

/** Acha o grupo pelo id, com o nome da região. */
export function findRoomGroup(groupId?: string) {
  for (const room of BASE_CHAT_ROOMS) {
    const group = room.groups.find((item) => item.id === groupId);
    if (group) return { ...group, roomName: room.name };
  }
  return null;
}
