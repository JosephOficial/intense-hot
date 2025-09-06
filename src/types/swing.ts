
export interface SwingHouseEvent {
  id: string;
  title: string;
  date: string;
  time: string;
  description: string;
  price?: string;
  location?: string;
  highlight?: string;
}

export interface SwingHouse {
  id: string;
  name: string;
  imageUrl: string;
  location: string;
  rating: number;
  featuredEvents: SwingHouseEvent[];
  isFavorite: boolean;
  description?: string;
}

export interface Party {
  id: string;
  name: string;
  imageUrl: string;
  price?: string;
  date: string;
  location?: string;
  isFeatured?: boolean;
}

export interface PartyModel {
  id: string;
  name: string;
  imageUrl: string;
  description?: string;
}
