import Redis from 'ioredis';
import heroData from './heroes-data.json';

// Initialize Redis client from the environment variable
// Enable TLS for secure connection to Upstash
const redis = new Redis(process.env.REDIS_URL as string, {
  tls: {},
});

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
    const pipeline = redis.pipeline();
    heroData.forEach(hero => {
      pipeline.hset('heroes', hero.index.toString(), JSON.stringify(hero));
    });
    await pipeline.exec();
    console.log('Database seeded successfully.');
  }
}

// Function to get all heroes from the database
export async function getAllHeroes(): Promise<Hero[]> {
  await seedData();
  const heroes = await redis.hvals('heroes');
  if (heroes.length === 0) {
    return [];
  }
  return heroes.map(hero => JSON.parse(hero)).sort((a, b) => a.index - b.index);
}
