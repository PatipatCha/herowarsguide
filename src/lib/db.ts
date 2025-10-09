import { kv } from '@vercel/kv';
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

// Helper function to seed the database if it's empty
async function seedData() {
  const heroesExist = await kv.exists('heroes');
  if (!heroesExist) {
    console.log('Seeding database with initial hero data...');
    const pipeline = kv.pipeline();
    (heroData as Hero[]).forEach(hero => {
      pipeline.hset('heroes', { [hero.index]: JSON.stringify(hero) });
    });
    await pipeline.exec();
    console.log('Database seeded successfully.');
  }
}

// Function to get all heroes from the database
export async function getAllHeroes(): Promise<Hero[]> {
  await seedData();
  const heroes = await kv.hgetall('heroes');
  if (!heroes) {
    return [];
  }
  // kv.hgetall returns an object of JSON strings, so we get the values and parse them
  return Object.values(heroes)
    .map(hero => JSON.parse(hero as string) as Hero)
    .sort((a, b) => a.index - b.index);
}
