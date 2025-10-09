import Redis from 'ioredis';
import data from './heroes-data.json';

// Initialize Redis client from the environment variable
const redis = new Redis(process.env.REDIS_URL as string);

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
  const heroesExist = await redis.exists('heroes');
  if (!heroesExist) {
    console.log('Seeding database with initial hero data...');
    // Use a pipeline to set all heroes in a single transaction
    const pipe = redis.pipeline();
    (data as Hero[]).forEach(hero => {
      pipe.set(`hero:${hero.index}`, JSON.stringify(hero));
    });
    // Also store a simple list of all hero keys for easy retrieval
    const heroKeys = (data as Hero[]).map(hero => `hero:${hero.index}`);
    pipe.rpush('heroes', ...heroKeys);
    
    await pipe.exec();
    console.log('Database seeded.');
  }
}

// Function to get all heroes
export async function getAllHeroes(): Promise<Hero[]> {
  await seedData();
  const heroKeys = await redis.lrange('heroes', 0, -1);

  if (!heroKeys || heroKeys.length === 0) {
    return [];
  }

  const heroesJson = await redis.mget(...heroKeys);
  const heroes = heroesJson
    .filter((heroJson): heroJson is string => heroJson !== null)
    .map(heroJson => JSON.parse(heroJson));

  // Sort by index to maintain original order
  return heroes.filter(Boolean).sort((a, b) => a.index - b.index);
}
