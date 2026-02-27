
'use client';

import Link from 'next/link';
import { Button } from '@/components/ui/button';
import { Plane, Compass, Map, ShieldCheck, Zap, Globe, LogIn, LayoutDashboard } from 'lucide-react';
import { useUser } from '@/firebase';

export default function Home() {
  const { user, isUserLoading } = useUser();

  return (
    <div className="flex flex-col min-h-screen">
      {/* Header */}
      <header className="px-4 lg:px-6 h-16 flex items-center border-b border-white/10 sticky top-0 z-50 glass-morphism">
        <Link className="flex items-center justify-center" href="/">
          <Plane className="h-6 w-6 text-accent mr-2" />
          <span className="font-headline font-bold text-xl">Trip Autopilot</span>
        </Link>
        <nav className="ml-auto flex gap-4 sm:gap-6 items-center">
          <Link className="text-sm font-medium hover:text-accent transition-colors" href="/planner">
            Planner
          </Link>
          {isUserLoading ? (
            <div className="h-8 w-8 animate-spin rounded-full border-2 border-primary border-t-transparent" />
          ) : user ? (
            <Link href="/dashboard">
              <Button variant="ghost" size="sm" className="gap-2">
                <LayoutDashboard className="h-4 w-4" /> Dashboard
              </Button>
            </Link>
          ) : (
            <Link href="/login">
              <Button variant="ghost" size="sm" className="gap-2">
                <LogIn className="h-4 w-4" /> Sign In
              </Button>
            </Link>
          )}
        </nav>
      </header>

      <main className="flex-1">
        {/* Hero Section */}
        <section className="w-full py-12 md:py-24 lg:py-32 xl:py-48 relative overflow-hidden">
          <div className="absolute inset-0 bg-gradient-to-b from-primary/10 to-transparent pointer-events-none" />
          <div className="container px-4 md:px-6 relative">
            <div className="flex flex-col items-center space-y-4 text-center">
              <div className="space-y-2">
                <h1 className="text-4xl font-headline font-bold tracking-tighter sm:text-5xl md:text-6xl lg:text-7xl">
                  Travel Planning on <span className="gradient-text">Autopilot</span>
                </h1>
                <p className="mx-auto max-w-[700px] text-muted-foreground md:text-xl">
                  Agentic AI powered travel planning. Multilingual voice input, weather-aware itineraries, and automated booking simulations.
                </p>
              </div>
              <div className="space-x-4">
                <Button asChild size="lg" className="bg-primary hover:bg-primary/90 text-primary-foreground rounded-full px-8">
                  <Link href="/planner">Start Planning Now</Link>
                </Button>
                <Button variant="outline" size="lg" className="rounded-full border-primary text-primary hover:bg-primary/10">
                  <Link href={user ? "/dashboard" : "/login"}>
                    {user ? "View Dashboard" : "Sign In to Save Trips"}
                  </Link>
                </Button>
              </div>
            </div>
          </div>
        </section>

        {/* Features Section */}
        <section className="w-full py-12 md:py-24 lg:py-32 bg-card">
          <div className="container px-4 md:px-6">
            <div className="grid gap-12 lg:grid-cols-3">
              <div className="flex flex-col items-center space-y-4 text-center">
                <div className="p-4 bg-primary/20 rounded-2xl">
                  <Zap className="h-8 w-8 text-primary" />
                </div>
                <h3 className="text-2xl font-headline font-bold">Agentic AI Planner</h3>
                <p className="text-muted-foreground">
                  Coordinated agents for flights, hotels, and weather optimize your trip in seconds.
                </p>
              </div>
              <div className="flex flex-col items-center space-y-4 text-center">
                <div className="p-4 bg-accent/20 rounded-2xl">
                  <Globe className="h-8 w-8 text-accent" />
                </div>
                <h3 className="text-2xl font-headline font-bold">Multilingual Voice</h3>
                <p className="text-muted-foreground">
                  Speak your request in English, Hindi, Telugu, and more. AI handles the translation.
                </p>
              </div>
              <div className="flex flex-col items-center space-y-4 text-center">
                <div className="p-4 bg-primary/20 rounded-2xl">
                  <ShieldCheck className="h-8 w-8 text-primary" />
                </div>
                <h3 className="text-2xl font-headline font-bold">Auto Booking</h3>
                <p className="text-muted-foreground">
                  Simulate full trip booking with one click. Get instant confirmations for your demo.
                </p>
              </div>
            </div>
          </div>
        </section>

        {/* Social Proof/Stats Simulation */}
        <section className="w-full py-12 md:py-24">
          <div className="container px-4 md:px-6">
            <div className="grid gap-6 lg:grid-cols-2 items-center">
              <div className="space-y-4">
                <h2 className="text-3xl font-headline font-bold tracking-tighter sm:text-4xl">
                  Smart Routes & Expense Splitting
                </h2>
                <p className="text-muted-foreground md:text-lg">
                  Whether it's a road trip with stops or group travel with friends, Trip Autopilot calculates tolls, fuel, and splits the bill automatically.
                </p>
                <ul className="grid gap-2">
                  <li className="flex items-center gap-2">
                    <Compass className="h-5 w-5 text-accent" />
                    <span>Google Maps Route Integration</span>
                  </li>
                  <li className="flex items-center gap-2">
                    <Map className="h-5 w-5 text-accent" />
                    <span>Road Trip Stop Recommendations</span>
                  </li>
                  <li className="flex items-center gap-2">
                    <Zap className="h-5 w-5 text-accent" />
                    <span>Real-time Weather Adjustments</span>
                  </li>
                </ul>
              </div>
              <div className="relative group">
                <img
                  alt="Dashboard Preview"
                  className="rounded-2xl border border-white/10 shadow-2xl transition-transform duration-500 group-hover:scale-[1.02]"
                  src="https://picsum.photos/seed/dashboard/800/600"
                  data-ai-hint="dashboard travel"
                />
              </div>
            </div>
          </div>
        </section>
      </main>

      <footer className="w-full py-6 border-t border-white/10 glass-morphism">
        <div className="container px-4 md:px-6 flex flex-col sm:flex-row justify-between items-center gap-4">
          <p className="text-xs text-muted-foreground">
            © 2024 Trip Autopilot Inc. All rights reserved.
          </p>
          <nav className="flex gap-4 sm:gap-6">
            <Link className="text-xs hover:underline underline-offset-4" href="#">
              Privacy Policy
            </Link>
            <Link className="text-xs hover:underline underline-offset-4" href="#">
              Terms of Service
            </Link>
          </nav>
        </div>
      </footer>
    </div>
  );
}
