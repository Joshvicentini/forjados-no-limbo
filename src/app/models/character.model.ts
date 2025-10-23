export interface Character {
  id?: string;
  name: string;
  type: 'PC' | 'NPC';
  race?: string;
  class?: string;
  level?: number;
  alignment?: string;
  background?: string;
  imageUrl?: string;
  description?: string;
  stats?: {
    strength?: number;
    dexterity?: number;
    constitution?: number;
    intelligence?: number;
    wisdom?: number;
    charisma?: number;
  };
  armorClass?: number;
  hitPoints?: number;
  speed?: number;
  abilities?: string[];
  notes?: string;
  createdAt?: Date;
  updatedAt?: Date;
}
