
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
  title: string;
  date: string;
  time: string;
  location: string;
  imageUrl: string;
  price: string;
  attendees: number;
  description: string;
  isFeatured?: boolean;
}
