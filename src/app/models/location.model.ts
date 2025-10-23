export interface Location {
  id?: string;
  name: string;
  type?: string;
  description?: string;
  imageUrls?: string[];
  mapImageUrl?: string;
  inhabitants?: string[];
  notableFeatures?: string[];
  secrets?: string[];
  createdAt?: Date;
  updatedAt?: Date;
}
