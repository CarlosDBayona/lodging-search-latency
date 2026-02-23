export interface SearchResultItem {
  id: number;
  name: string;
  city: string;
  capacity: number;
  pricePerNight: number;
  rating: number;
  amenities: string[];
  availableFrom: string;
  availableTo: string;
}

export interface SearchResponse {
  source: 'cache' | 'db';
  count: number;
  data: SearchResultItem[];
}
