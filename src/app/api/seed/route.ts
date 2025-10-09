'use server';
import { NextResponse } from 'next/server';
import { initializeFirebase } from '@/firebase/server';
import { collection, writeBatch, doc } from 'firebase/firestore';
import heroData from '@/lib/heroes-data.json';

export async function GET() {
  const { firestore } = initializeFirebase();
  const heroesCollection = collection(firestore, 'heroes');

  try {
    const batch = writeBatch(firestore);
    heroData.forEach((hero) => {
      const docRef = doc(heroesCollection, hero.name.toLowerCase().replace(/\s/g, '-'));
      batch.set(docRef, hero);
    });
    await batch.commit();
    console.log('Successfully seeded hero data to Firestore.');
    return NextResponse.json({
      ok: true,
      message: 'Successfully seeded hero data.',
    });
  } catch (error) {
    console.error('Error seeding data:', error);
    return new NextResponse(
      JSON.stringify({ ok: false, message: 'Failed to seed data.' }),
      { status: 500 }
    );
  }
}
