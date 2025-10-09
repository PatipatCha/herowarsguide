import heroData from './heroes-data.json';

export type Hero = {
  index: number;
  name: string;
  Role: string[];
  Position: string;
  Faction: string;
  Tier: string;
  HealthMax: number | null;
  PhysicalAttackMax: number | null;
  MagicAttackMax: number | null;
  ArmorMax: number | null;
  MagicDefenseMax: number | null;
};

// Function to get all heroes from the local JSON file
export function getAllHeroes(): Hero[] {
  // The data is imported directly, so we can just return it after sorting.
  return [...heroData].sort((a, b) => a.index - b.index);
}
