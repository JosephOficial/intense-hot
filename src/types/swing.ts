
export interface SwingHouseEvent {
  id: string;
  title: string;
  date: string;
  time: string;
  description: string;
}

export interface SwingHouse {
  id: string;
  name: string;
  imageUrl: string;
  location: string;
  rating: number;
  featuredEvents: SwingHouseEvent[];
  isFavorite: boolean;
}
