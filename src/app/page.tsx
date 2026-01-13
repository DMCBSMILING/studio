import Link from 'next/link';
import { Button } from '@/components/ui/button';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { ArrowRight, ShieldCheck } from 'lucide-react';
import { Logo } from '@/components/icons/Logo';

export default function LandingPage() {
  return (
    <div className="flex min-h-screen flex-col items-center justify-center bg-background p-4">
      <main className="flex w-full max-w-md flex-col items-center gap-8">
        <div className="flex flex-col items-center gap-4 text-center">
          <Logo className="h-16 w-16 text-primary" />
          <h1 className="text-4xl font-bold tracking-tight text-foreground">
            Davao EBike Connect
          </h1>
          <p className="text-muted-foreground">
            Your smart solution for urban mobility in Davao City.
          </p>
        </div>

        <Card className="w-full">
          <CardHeader>
            <CardTitle>Welcome</CardTitle>
            <CardDescription>Choose your experience to get started.</CardDescription>
          </CardHeader>
          <CardContent className="grid gap-4">
            <Link href="/dashboard" passHref>
              <Button className="w-full justify-between" size="lg">
                <span>User Dashboard</span>
                <ArrowRight />
              </Button>
            </Link>
            <Link href="/admin" passHref>
              <Button variant="secondary" className="w-full justify-between" size="lg">
                <span>Admin Panel</span>
                <ShieldCheck />
              </Button>
            </Link>
          </CardContent>
        </Card>
      </main>
      <footer className="mt-8 text-center text-sm text-muted-foreground">
        © {new Date().getFullYear()} Davao EBike Connect. All Rights Reserved.
      </footer>
    </div>
  );
}
