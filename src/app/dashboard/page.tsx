'use client';

import { useEffect, useState } from 'react';
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Badge } from '@/components/ui/badge';
import { 
  Calendar, 
  MapPin, 
  Users, 
  Banknote, 
  CloudSun, 
  ArrowRight,
  Plane,
  Hotel,
  Activity,
  Train,
  Car,
  Bike
} from 'lucide-react';
import Link from 'next/link';

export default function DashboardPage() {
  const [trip, setTrip] = useState<any>(null);

  useEffect(() => {
    const data = localStorage.getItem('currentTrip');
    if (data) {
      setTrip(JSON.parse(data));
    }
  }, []);

  if (!trip) {
    return (
      <div className="flex flex-col items-center justify-center min-h-[60vh] space-y-6">
        <Card className="max-w-md w-full glass-morphism">
          <CardHeader className="text-center">
            <div className="mx-auto bg-primary/20 w-16 h-16 rounded-full flex items-center justify-center mb-4">
              <MapPin className="h-8 w-8 text-primary" />
            </div>
            <CardTitle>No Active Trip Found</CardTitle>
            <CardDescription>You haven't planned a trip yet. Start your journey with our AI agent.</CardDescription>
          </CardHeader>
          <CardContent className="flex justify-center">
            <Button asChild className="rounded-full px-8">
              <Link href="/planner">Plan a Trip</Link>
            </Button>
          </CardContent>
        </Card>
      </div>
    );
  }

  const getTransportIcon = (mode: string) => {
    switch (mode?.toLowerCase()) {
      case 'train': return <Train className="h-6 w-6 text-accent" />;
      case 'car': return <Car className="h-6 w-6 text-accent" />;
      case 'bike': return <Bike className="h-6 w-6 text-accent" />;
      default: return <Plane className="h-6 w-6 text-accent" />;
    }
  };

  const getTransportLabel = (mode: string) => {
    switch (mode?.toLowerCase()) {
      case 'train': return 'Train';
      case 'car': return 'Car/Road Trip';
      case 'bike': return 'Bike';
      default: return 'Flight';
    }
  };

  return (
    <div className="space-y-8 max-w-7xl mx-auto">
      <div className="flex flex-col md:flex-row justify-between items-start md:items-center gap-4">
        <div>
          <h1 className="text-3xl font-headline font-bold">Trip to {trip.meta?.destination}</h1>
          <p className="text-muted-foreground">Detailed overview of your upcoming adventure.</p>
        </div>
        <div className="flex gap-2">
          <Badge variant="outline" className="border-accent text-accent px-4 py-1.5 rounded-full">
            <CloudSun className="h-4 w-4 mr-2" />
            28°C - Sunny
          </Badge>
          <Button variant="default" className="bg-accent text-accent-foreground hover:bg-accent/80 rounded-full">
            Export PDF
          </Button>
        </div>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6">
        <Card className="glass-morphism">
          <CardContent className="p-6 flex items-center gap-4">
            <div className="p-3 bg-primary/20 rounded-xl">
              <Calendar className="h-6 w-6 text-primary" />
            </div>
            <div>
              <p className="text-sm text-muted-foreground">Duration</p>
              <p className="font-bold">{trip.meta?.numberOfDays} Days</p>
            </div>
          </CardContent>
        </Card>
        <Card className="glass-morphism">
          <CardContent className="p-6 flex items-center gap-4">
            <div className="p-3 bg-accent/20 rounded-xl">
              <Banknote className="h-6 w-6 text-accent" />
            </div>
            <div>
              <p className="text-sm text-muted-foreground">Budget</p>
              <p className="font-bold">₹{trip.meta?.budget?.toLocaleString()}</p>
            </div>
          </CardContent>
        </Card>
        <Card className="glass-morphism">
          <CardContent className="p-6 flex items-center gap-4">
            <div className="p-3 bg-primary/20 rounded-xl">
              <Users className="h-6 w-6 text-primary" />
            </div>
            <div>
              <p className="text-sm text-muted-foreground">Group Size</p>
              <p className="font-bold">{trip.meta?.numberOfPeople || 1} Person</p>
            </div>
          </CardContent>
        </Card>
        <Card className="glass-morphism">
          <CardContent className="p-6 flex items-center gap-4">
            <div className="p-3 bg-accent/20 rounded-xl">
              {getTransportIcon(trip.meta?.transportMode)}
            </div>
            <div>
              <p className="text-sm text-muted-foreground">Transport</p>
              <p className="font-bold capitalize">{trip.meta?.transportMode || 'Flight'}</p>
            </div>
          </CardContent>
        </Card>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
        <div className="lg:col-span-2 space-y-8">
          <Card className="glass-morphism overflow-hidden">
            <img 
              src={`https://picsum.photos/seed/${trip.meta?.destination}/800/300`} 
              alt={trip.meta?.destination} 
              className="w-full h-48 object-cover opacity-60"
            />
            <CardHeader>
              <CardTitle className="font-headline">Travel Plan Summary</CardTitle>
            </CardHeader>
            <CardContent>
              <p className="text-muted-foreground leading-relaxed">
                {trip.overallTravelPlan || "Your agent has created a comprehensive plan focusing on your interests and current weather. Tap into the details below."}
              </p>
              <div className="grid grid-cols-1 sm:grid-cols-3 gap-4 mt-6">
                <div className="flex flex-col gap-1 p-4 bg-white/5 rounded-xl border border-white/5">
                  <span className="text-xs text-muted-foreground flex items-center gap-1">
                    {getTransportIcon(trip.meta?.transportMode)} {getTransportLabel(trip.meta?.transportMode)}
                  </span>
                  <span className="font-bold text-green-400">Optimized</span>
                </div>
                <div className="flex flex-col gap-1 p-4 bg-white/5 rounded-xl border border-white/5">
                  <span className="text-xs text-muted-foreground flex items-center gap-1">
                    <Hotel className="h-3 w-3" /> Hotels
                  </span>
                  <span className="font-bold text-accent">Budget Friendly</span>
                </div>
                <div className="flex flex-col gap-1 p-4 bg-white/5 rounded-xl border border-white/5">
                  <span className="text-xs text-muted-foreground flex items-center gap-1">
                    <Activity className="h-3 w-3" /> Activities
                  </span>
                  <span className="font-bold">{trip.itinerary?.length ? trip.itinerary.length * 3 : 5}+ Planned</span>
                </div>
              </div>
            </CardContent>
          </Card>

          <div className="space-y-4">
            <div className="flex items-center justify-between">
              <h2 className="text-2xl font-headline font-bold">Upcoming Itinerary</h2>
              <Link href="/dashboard/itinerary" className="text-primary hover:text-primary/80 flex items-center gap-1 text-sm">
                View All <ArrowRight className="h-4 w-4" />
              </Link>
            </div>
            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              {trip.itinerary?.slice(0, 2).map((day: any) => (
                <Card key={day.day} className="glass-morphism">
                  <CardHeader className="pb-2">
                    <Badge variant="secondary" className="w-fit">Day {day.day}</Badge>
                    <CardTitle className="text-lg mt-2">{day.date}</CardTitle>
                  </CardHeader>
                  <CardContent className="space-y-3">
                    {day.activities.slice(0, 3).map((act: string, i: number) => (
                      <div key={i} className="flex gap-2 text-sm">
                        <span className="text-accent font-bold">•</span>
                        <span className="text-muted-foreground line-clamp-1">{act}</span>
                      </div>
                    ))}
                  </CardContent>
                </Card>
              ))}
            </div>
          </div>
        </div>

        <div className="space-y-8">
          <Card className="glass-morphism">
            <CardHeader>
              <CardTitle className="text-xl font-headline">Recommended Places</CardTitle>
            </CardHeader>
            <CardContent className="space-y-4">
              {(trip.recommendedPlaces || []).slice(0, 4).map((place: string, i: number) => (
                <div key={i} className="flex items-center gap-4 group cursor-pointer">
                  <img src={`https://picsum.photos/seed/place-${i}/100/100`} className="h-12 w-12 rounded-lg object-cover group-hover:opacity-80 transition-opacity" />
                  <div className="flex-1">
                    <p className="font-medium line-clamp-1">{place}</p>
                    <p className="text-xs text-muted-foreground">Recommended for you</p>
                  </div>
                  <Badge className="bg-primary/20 text-primary border-none text-[10px]">Highly Rated</Badge>
                </div>
              ))}
            </CardContent>
          </Card>

          <Card className="glass-morphism border-accent/30 bg-accent/5">
            <CardHeader>
              <CardTitle className="text-xl font-headline text-accent">Auto Booking Agent</CardTitle>
              <CardDescription>Simulate the booking of your entire trip with one click.</CardDescription>
            </CardHeader>
            <CardContent>
              <Button asChild className="w-full bg-accent text-accent-foreground hover:bg-accent/90 rounded-xl">
                <Link href="/dashboard/bookings">Launch Booking Agent</Link>
              </Button>
            </CardContent>
          </Card>
        </div>
      </div>
    </div>
  );
}
