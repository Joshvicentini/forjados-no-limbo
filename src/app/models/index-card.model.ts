export interface IndexCard {
  id?: string;
  title: string;
  category: 'quest' | 'item' | 'plot' | 'note' | 'other';
  content: string;
  tags?: string[];
  relatedCharacters?: string[];
  relatedLocations?: string[];
  imageUrl?: string;
  priority?: 'low' | 'medium' | 'high';
  createdAt?: Date;
  updatedAt?: Date;
}
