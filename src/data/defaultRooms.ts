import { ROOM_COVERS } from "./roomCovers";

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
  { regionId: "1", regionName: "São Paulo", groupId: "1", groupName: "SP · GERAL", image: ROOM_COVERS.geralSP },
  { regionId: "1", regionName: "São Paulo", groupId: "2", groupName: "SP · CASAIS VERIFICADOS ✅", image: ROOM_COVERS.casais },
  { regionId: "1", regionName: "São Paulo", groupId: "3", groupName: "SP · SÓ AS MENINAS 🎉", image: ROOM_COVERS.meninas },
  { regionId: "1", regionName: "São Paulo", groupId: "4", groupName: "SP · HOT VIDEOS", image: ROOM_COVERS.videos },
  // Rio
  { regionId: "2", regionName: "Rio de Janeiro", groupId: "6", groupName: "RJ · GERAL", image: ROOM_COVERS.geralRJ },
  { regionId: "2", regionName: "Rio de Janeiro", groupId: "7", groupName: "RJ · CASAIS VERIFICADOS ✅", image: ROOM_COVERS.casais },
  { regionId: "2", regionName: "Rio de Janeiro", groupId: "8", groupName: "RJ · SÓ AS MENINAS", image: ROOM_COVERS.meninas },
  { regionId: "2", regionName: "Rio de Janeiro", groupId: "9", groupName: "RJ · HOT VIDEOS", image: ROOM_COVERS.videos },
  // Minas
  { regionId: "3", regionName: "Minas Gerais", groupId: "11", groupName: "MG · GERAL", image: ROOM_COVERS.geralMG },
  { regionId: "3", regionName: "Minas Gerais", groupId: "12", groupName: "MG · CASAIS VERIFICADOS ✅", image: ROOM_COVERS.casais },
  { regionId: "3", regionName: "Minas Gerais", groupId: "13", groupName: "MG · SÓ AS MENINAS", image: ROOM_COVERS.meninas },
  { regionId: "3", regionName: "Minas Gerais", groupId: "14", groupName: "MG · HOT VIDEO", image: ROOM_COVERS.videos },
];
