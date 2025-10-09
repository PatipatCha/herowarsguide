import { NextResponse } from 'next/server';

// This is a placeholder for a cron job.
// You can implement your scheduled tasks here.
// For more information on cron jobs with Vercel, see:
// https://vercel.com/docs/cron-jobs

export async function GET() {
  try {
    // Example: Add your cron job logic here.
    // e.g., fetching data from an API, updating a database, etc.
    console.log("Cron job executed successfully at", new Date().toISOString());

    return NextResponse.json({
      ok: true,
      message: 'Cron job executed successfully.',
    });
  } catch (error) {
    console.error('Cron job failed:', error);
    return new NextResponse(
      JSON.stringify({ ok: false, message: 'Cron job failed.' }),
      { status: 500 }
    );
  }
}
