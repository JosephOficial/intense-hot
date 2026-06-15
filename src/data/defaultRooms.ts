// Default app rooms used for forwarding & navigation.
// Mantém o mesmo formato usado em src/pages/Rooms.tsx (ids text).
export interface DefaultRoomTarget {
  regionId: string;
  regionName: string;
  groupId: string;
  groupName: string;
  image: string;
}

export const DEFAULT_ROOMS: DefaultRoomTarget[] = [
  // São Paulo
  { regionId: "1", regionName: "São Paulo", groupId: "1", groupName: "SP · GERAL", image: "https://images.unsplash.com/photo-1605810230434-7631ac76ec81?auto=format&fit=crop&w=200&q=70" },
  { regionId: "1", regionName: "São Paulo", groupId: "2", groupName: "SP · CASAIS VERIFICADOS ✅", image: "https://images.unsplash.com/photo-1519389950473-47ba0277781c?auto=format&fit=crop&w=200&q=70" },
  { regionId: "1", regionName: "São Paulo", groupId: "3", groupName: "SP · SÓ AS MENINAS 🎉", image: "https://images.unsplash.com/photo-1487252665478-c0c7904f3b02?auto=format&fit=crop&w=200&q=70" },
  { regionId: "1", regionName: "São Paulo", groupId: "4", groupName: "SP · HOT VIDEOS", image: "https://images.unsplash.com/photo-1469041797191-d5978b7c3f87?auto=format&fit=crop&w=200&q=70" },
  // Rio
  { regionId: "2", regionName: "Rio de Janeiro", groupId: "6", groupName: "RJ · GERAL", image: "https://images.unsplash.com/photo-1517022812141-c3971b4b1ff2?auto=format&fit=crop&w=200&q=70" },
  { regionId: "2", regionName: "Rio de Janeiro", groupId: "7", groupName: "RJ · CASAIS VERIFICADOS ✅", image: "https://images.unsplash.com/photo-1605810230434-7631ac76ec81?auto=format&fit=crop&w=200&q=70" },
  { regionId: "2", regionName: "Rio de Janeiro", groupId: "8", groupName: "RJ · SÓ AS MENINAS", image: "https://images.unsplash.com/photo-1519389950473-47ba0277781c?auto=format&fit=crop&w=200&q=70" },
  { regionId: "2", regionName: "Rio de Janeiro", groupId: "9", groupName: "RJ · HOT VIDEOS", image: "https://images.unsplash.com/photo-1487252665478-c0c7904f3b02?auto=format&fit=crop&w=200&q=70" },
  // Minas
  { regionId: "3", regionName: "Minas Gerais", groupId: "11", groupName: "MG · GERAL", image: "https://images.unsplash.com/photo-1452378174528-4d19a1c77c63?auto=format&fit=crop&w=200&q=70" },
  { regionId: "3", regionName: "Minas Gerais", groupId: "12", groupName: "MG · CASAIS VERIFICADOS ✅", image: "https://images.unsplash.com/photo-1517022812141-c3971b4b1ff2?auto=format&fit=crop&w=200&q=70" },
  { regionId: "3", regionName: "Minas Gerais", groupId: "13", groupName: "MG · SÓ AS MENINAS", image: "https://images.unsplash.com/photo-1605810230434-7631ac76ec81?auto=format&fit=crop&w=200&q=70" },
  { regionId: "3", regionName: "Minas Gerais", groupId: "14", groupName: "MG · HOT VIDEO", image: "https://images.unsplash.com/photo-1519389950473-47ba0277781c?auto=format&fit=crop&w=200&q=70" },
];
