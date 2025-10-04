import { Button } from '@/components/ui/button';
import Link from 'next/link';
import { LogIn, ShieldCheck } from 'lucide-react';

export default function Home() {
  return (
    <main className="flex min-h-screen flex-col items-center justify-center bg-background text-foreground">
      <div className="container mx-auto flex flex-col items-center justify-center gap-12 px-4 py-16 text-center">
        <div className="flex flex-col items-center gap-2">
          <h1 className="text-5xl font-extrabold tracking-tight sm:text-[5rem] font-headline">
            J-<span className="text-primary">APIDocs</span>
          </h1>
          <p className="max-w-2xl text-lg text-muted-foreground">
            Welcome to your API documentation hub. Please select your access level to proceed.
          </p>
        </div>
        <div className="flex flex-col items-center gap-4 sm:flex-row">
          <Link href="/superadmin/login" passHref>
            <Button size="lg" className="w-64 transform transition-transform duration-300 hover:scale-105">
              <ShieldCheck className="mr-2 h-5 w-5" /> Super Admin Login
            </Button>
          </Link>
          <Link href="/admin/login" passHref>
            <Button size="lg" variant="secondary" className="w-64 transition-transform duration-300 hover:scale-105">
              <LogIn className="mr-2 h-5 w-5" /> Admin Login
            </Button>
          </Link>
        </div>
      </div>
    </main>
  );
}
