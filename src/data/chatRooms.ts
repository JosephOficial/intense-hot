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
        image: "https://images.unsplash.com/photo-1605810230434-7631ac76ec81?auto=format&fit=crop&w=800&q=80",
        isHot: true 
      },
      { 
        id: "2", 
        name: "CASAIS VERIFICADOS ✅", 
        members: 380,
        image: "https://images.unsplash.com/photo-1519389950473-47ba0277781c?auto=format&fit=crop&w=800&q=80",
        isHot: true 
      },
      { 
        id: "3", 
        name: "SÓ AS MENINAS 🎉", 
        members: 290,
        image: "https://images.unsplash.com/photo-1487252665478-c0c7904f3b02?auto=format&fit=crop&w=800&q=80"
      },
      { 
        id: "4", 
        name: "HOT VIDEOS", 
        members: 375,
        image: "https://images.unsplash.com/photo-1469041797191-d5978b7c3f87?auto=format&fit=crop&w=800&q=80"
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
        image: "https://images.unsplash.com/photo-1517022812141-c3971b4b1ff2?auto=format&fit=crop&w=800&q=80"
      },
      { 
        id: "7", 
        name: "CASAIS VERIFICADOS ✅", 
        members: 180, 
        lastMessage: "Qual a boa?",
        image: "https://images.unsplash.com/photo-1605810230434-7631ac76ec81?auto=format&fit=crop&w=800&q=80"
      },
      { 
        id: "8", 
        name: "SÓ AS MENINAS", 
        members: 220, 
        lastMessage: "To indo",
        image: "https://images.unsplash.com/photo-1519389950473-47ba0277781c?auto=format&fit=crop&w=800&q=80"
      },
      { 
        id: "9", 
        name: "HOT VIDEOS", 
        members: 190, 
        lastMessage: "Happy hour?",
        image: "https://images.unsplash.com/photo-1487252665478-c0c7904f3b02?auto=format&fit=crop&w=800&q=80"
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
        image: "https://images.unsplash.com/photo-1452378174528-4d19a1c77c63?auto=format&fit=crop&w=800&q=80"
      },
      { 
        id: "12", 
        name: "CASAIS VERIFICADOS ✅", 
        members: 380, 
        lastMessage: "Vamos marcar?",
        image: "https://images.unsplash.com/photo-1517022812141-c3971b4b1ff2?auto=format&fit=crop&w=800&q=80"
      },
      { 
        id: "13", 
        name: "SÓ AS MENINAS", 
        members: 350, 
        lastMessage: "Próxima parada:",
        image: "https://images.unsplash.com/photo-1605810230434-7631ac76ec81?auto=format&fit=crop&w=800&q=80"
      },
      { 
        id: "14", 
        name: "HOT VIDEO", 
        members: 450, 
        lastMessage: "Alguém online?",
        image: "https://images.unsplash.com/photo-1519389950473-47ba0277781c?auto=format&fit=crop&w=800&q=80"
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
