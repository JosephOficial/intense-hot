import type { SwingHouse, SwingHouseEvent } from "@/types/swing";

/** Usada só enquanto as tabelas de casas não existirem no banco. */
export const SWING_HOUSES: SwingHouse[] = [
  {
    id: "1",
    name: "Enigma Club",
    imageUrl: "https://images.unsplash.com/photo-1492684223066-81342ee5ff30?auto=format&fit=crop&w=1200&q=80",
    location: "São Paulo, SP",
    rating: 4.8,
    featuredEvents: [
      { id: "101", title: "CUCKOLDING", date: "01/02/2024", time: "22:00", description: "Noite temática para casais e solteiros.", price: "R$ 150,00", highlight: "HOT WIVES" },
      { id: "102", title: "Pool Party de Verão", date: "05/08/2023", time: "14:00", description: "Festa na piscina com música e diversão garantida." },
    ],
  },
  {
    id: "2",
    name: "Swing do Prazer",
    imageUrl: "https://images.unsplash.com/photo-1533174072545-7a4b6ad7a6c3?auto=format&fit=crop&w=1200&q=80",
    location: "Rio de Janeiro, RJ",
    rating: 4.6,
    featuredEvents: [
      { id: "201", title: "NOITE DO MÉNAGE", date: "09/08/2023", time: "23:00", description: "CASAIS, HOMENS E MULHERES - NOITE AGITADA", price: "R$ 190,00", highlight: "HOT SINGLES" },
    ],
  },
  {
    id: "3",
    name: "Enigma Club",
    imageUrl: "https://images.unsplash.com/photo-1605810230434-7631ac76ec81?auto=format&fit=crop&w=1200&q=80",
    location: "Belo Horizonte, MG",
    rating: 4.7,
    featuredEvents: [
      { id: "301", title: "TERÇA NELA", date: "30/07/2023", time: "21:00", description: "DEIXE A MULHER EM FOCO, ROLE DIFERENCIADO P/ HOMENS QUE GOSTAM DE DIVIDIR SUA MULHER", price: "R$ 200,00", highlight: "FREE STYLE" },
      { id: "302", title: "Festival de Verão", date: "12/08/2023", time: "15:00", description: "Três dias de festa com atrações especiais." },
    ],
  },
];

/** Evento junto da casa onde acontece, para listar tudo numa tela só. */
export interface HouseEvent {
  house: SwingHouse;
  event: SwingHouseEvent;
}

/** Converte "dd/mm/aaaa" + "hh:mm" em Date. */
export function eventDate(event: SwingHouseEvent) {
  const [day, month, year] = event.date.split("/").map(Number);
  const [hour, minute] = event.time.split(":").map(Number);
  return new Date(year, month - 1, day, hour || 0, minute || 0);
}

/** Separa a agenda: próximos do mais perto ao mais longe, anteriores do mais recente ao mais antigo. */
export function splitEvents(houses: SwingHouse[], now = new Date()) {
  const startOfToday = new Date(now.getFullYear(), now.getMonth(), now.getDate());
  const all: HouseEvent[] = houses.flatMap((house) => house.featuredEvents.map((event) => ({ house, event })));
  const time = (item: HouseEvent) => eventDate(item.event).getTime();
  return {
    upcoming: all.filter((item) => time(item) >= startOfToday.getTime()).sort((a, b) => time(a) - time(b)),
    past: all.filter((item) => time(item) < startOfToday.getTime()).sort((a, b) => time(b) - time(a)),
  };
}
