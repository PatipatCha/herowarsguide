import { kv } from '@vercel/kv';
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

// Helper function to seed the database if it's empty
async function seedData() {
  const heroesExist = await kv.exists('heroes');
  if (!heroesExist) {
    console.log('Seeding database with initial hero data...');
    // Use a pipeline to set all heroes in a single transaction
    const pipe = kv.pipeline();
    (data as Hero[]).forEach(hero => {
      pipe.hset(`hero:${hero.index}`, hero);
    });
    // Also store a simple list of all hero keys for easy retrieval
    const heroKeys = (data as Hero[]).map(hero => `hero:${hero.index}`);
    pipe.set('heroes', heroKeys);
    
    await pipe.exec();
    console.log('Database seeded.');
  }
}

// Function to get all heroes
export async function getAllHeroes(): Promise<Hero[]> {
  await seedData();
  const heroKeys = await kv.get<string[]>('heroes');

  if (!heroKeys || heroKeys.length === 0) {
    return [];
  }

  const heroes = await kv.mget<Hero[]>(...heroKeys);
  // Sort by index to maintain original order
  return heroes.filter(Boolean).sort((a, b) => a.index - b.index);
}
