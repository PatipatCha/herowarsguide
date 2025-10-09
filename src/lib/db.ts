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
      // Use hset to store each hero object with its index as the field
      pipeline.hset('heroes', { [hero.index]: hero });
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
  // kv.hgetall with ioredis returns an object where keys are fields and values are already objects.
  // We just need to get the values and sort them.
  return Object.values(heroes)
    .sort((a, b) => (a as Hero).index - (b as Hero).index) as Hero[];
}