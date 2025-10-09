'use server';
import { NextResponse } from 'next/server';
import { initializeApp } from 'firebase-admin/app';
import { getFirestore } from 'firebase-admin/firestore';
import { credential } from 'firebase-admin';
import heroData from '@/lib/heroes-data.json';

// Check if the app is already initialized to avoid re-initialization
let app;
if (!process.env.FIREBASE_ADMIN_SDK) {
  console.log('Firebase Admin SDK config not found, skipping initialization.');
} else {
  try {
    const serviceAccount = JSON.parse(process.env.FIREBASE_ADMIN_SDK);
    app = initializeApp({
      credential: credential.cert(serviceAccount),
    });
  } catch (e) {
    console.error('Failed to parse FIREBASE_ADMIN_SDK', e);
  }
}

export async function GET() {
  if (!app) {
    return NextResponse.json(
      { ok: false, message: 'Firebase Admin SDK not initialized.' },
      { status: 500 }
    );
  }

  const db = getFirestore(app);
  const heroesCollection = db.collection('heroes');

  try {
    const batch = db.batch();
    heroData.forEach((hero) => {
      const docRef = heroesCollection.doc(hero.name.toLowerCase().replace(/\s/g, '-'));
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
