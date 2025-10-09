import Loki from 'lokijs';
import data from './heroes-data.json';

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

// Initialize database
const db = new Loki('heroes.db');

// Add a collection to the database
let heroes = db.getCollection<Hero>('heroes');
if (heroes === null) {
  heroes = db.addCollection<Hero>('heroes', { unique: ['index', 'name'] });
}

// Populate collection with data if it's empty
if (heroes.count() === 0) {
  heroes.insert(data as Hero[]);
}

export { db, heroes };
