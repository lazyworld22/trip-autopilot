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
  Bike,
  Compass,
  Clock,
  Navigation,
  Sparkles,
  BarChart3,
  BookmarkCheck,
  Wallet
} from 'lucide-react';
import Link from 'next/link';
import { Bar, BarChart, CartesianGrid, XAxis, ResponsiveContainer, Cell } from "recharts";
import {
  ChartConfig,
  ChartContainer,
  ChartTooltip,
  ChartTooltipContent,
} from "@/components/ui/chart";

const chartConfig = {
  amount: {
    label: "Cost (₹)",
    color: "hsl(var(--primary))",
  },
} satisfies ChartConfig;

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

  const budgetSplitData = [
    { name: 'Bookings', amount: trip.totalBookingsCost || (trip.meta?.budget * 0.6) || 0, color: 'hsl(var(--primary))' },
    { name: 'Daily Exp', amount: trip.totalDailyExpensesCost || (trip.meta?.budget * 0.4) || 0, color: 'hsl(var(--accent))' },
  ];

  return (
    <div className="space-y-8 max-w-7xl mx-auto">
      <div className="flex flex-col md:flex-row justify-between items-start md:items-center gap-4">
        <div>
          <h1 className="text-3xl font-headline font-bold flex items-center gap-3">
            <span className="bg-primary/10 p-2 rounded-xl text-primary"><Navigation className="h-6 w-6" /></span>
            Trip to {trip.meta?.destination}
          </h1>
          <p className="text-muted-foreground mt-1">Budget effectively allocated between Bookings and Expenses.</p>
        </div>
        <div className="flex gap-2">
          <Badge variant="outline" className="border-primary/30 bg-primary/5 text-primary px-4 py-1.5 rounded-full font-bold">
            <CloudSun className="h-4 w-4 mr-2" />
            28°C Sunny
          </Badge>
          <Button variant="default" className="bg-primary text-primary-foreground hover:bg-primary/90 rounded-full shadow-lg shadow-primary/20">
            Export Itinerary
          </Button>
        </div>
      </div>

      {/* Budget Slot Overview */}
      <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
        <Card className="glass-morphism border-primary/20 bg-primary/5">
          <CardContent className="p-6 flex items-center justify-between">
            <div className="flex items-center gap-4">
              <div className="h-12 w-12 rounded-2xl bg-primary/20 flex items-center justify-center text-primary">
                <BookmarkCheck className="h-6 w-6" />
              </div>
              <div>
                <p className="text-xs font-bold uppercase tracking-wider text-muted-foreground">Slot 1: Bookings</p>
                <p className="text-2xl font-headline font-bold">₹{(trip.totalBookingsCost || (trip.meta?.budget * 0.6)).toLocaleString()}</p>
              </div>
            </div>
            <div className="text-right">
              <Badge className="bg-primary text-primary-foreground border-none">Upfront</Badge>
              <p className="text-[10px] text-muted-foreground mt-1">Flights & Stays</p>
            </div>
          </CardContent>
        </Card>
        <Card className="glass-morphism border-accent/20 bg-accent/5">
          <CardContent className="p-6 flex items-center justify-between">
            <div className="flex items-center gap-4">
              <div className="h-12 w-12 rounded-2xl bg-accent/20 flex items-center justify-center text-accent">
                <Wallet className="h-6 w-6" />
              </div>
              <div>
                <p className="text-xs font-bold uppercase tracking-wider text-muted-foreground">Slot 2: Daily Expenses</p>
                <p className="text-2xl font-headline font-bold">₹{(trip.totalDailyExpensesCost || (trip.meta?.budget * 0.4)).toLocaleString()}</p>
              </div>
            </div>
            <div className="text-right">
              <Badge variant="outline" className="border-accent text-accent">On-the-go</Badge>
              <p className="text-[10px] text-muted-foreground mt-1">Food & Local</p>
            </div>
          </CardContent>
        </Card>
      </div>

      <Card className="glass-morphism border-primary/10 overflow-hidden">
        <CardContent className="p-0">
          <div className="grid grid-cols-1 md:grid-cols-3">
            <div className="p-6 md:col-span-2 space-y-6">
              <div>
                <h3 className="text-sm font-bold uppercase tracking-widest text-muted-foreground mb-4">Quick Route Overview</h3>
                <div className="flex items-center justify-between relative px-4">
                  <div className="absolute top-1/2 left-0 w-full h-0.5 bg-dashed border-t-2 border-dashed border-primary/20 -translate-y-1/2 z-0" />
                  
                  <div className="relative z-10 flex flex-col items-center gap-2">
                    <div className="h-12 w-12 rounded-full bg-background border-2 border-primary flex items-center justify-center shadow-xl">
                      <MapPin className="h-5 w-5 text-primary" />
                    </div>
                    <span className="text-xs font-bold">Origin</span>
                  </div>

                  <div className="relative z-10 flex flex-col items-center gap-2">
                    <div className="h-10 w-10 rounded-full bg-primary/10 border border-primary/20 flex items-center justify-center animate-pulse">
                      {getTransportIcon(trip.meta?.transportMode)}
                    </div>
                    <span className="text-[10px] text-muted-foreground uppercase">{trip.meta?.transportMode || 'Flight'}</span>
                  </div>

                  <div className="relative z-10 flex flex-col items-center gap-2">
                    <div className="h-12 w-12 rounded-full bg-primary flex items-center justify-center shadow-xl shadow-primary/40">
                      <Compass className="h-5 w-5 text-primary-foreground" />
                    </div>
                    <span className="text-xs font-bold">{trip.meta?.destination}</span>
                  </div>
                </div>
              </div>

              <div className="grid grid-cols-2 sm:grid-cols-4 gap-4">
                <div className="p-3 rounded-2xl bg-primary/5 border border-primary/10">
                  <p className="text-[10px] text-muted-foreground uppercase font-bold mb-1">Duration</p>
                  <p className="font-bold text-sm flex items-center gap-1"><Calendar className="h-3 w-3" /> {trip.meta?.numberOfDays} Days</p>
                </div>
                <div className="p-3 rounded-2xl bg-primary/5 border border-primary/10">
                  <p className="text-[10px] text-muted-foreground uppercase font-bold mb-1">Total Budget</p>
                  <p className="font-bold text-sm flex items-center gap-1"><Banknote className="h-3 w-3" /> ₹{trip.meta?.budget?.toLocaleString()}</p>
                </div>
                <div className="p-3 rounded-2xl bg-primary/5 border border-primary/10">
                  <p className="text-[10px] text-muted-foreground uppercase font-bold mb-1">Group Size</p>
                  <p className="font-bold text-sm flex items-center gap-1"><Users className="h-3 w-3" /> {trip.meta?.numberOfPeople || 1} Person</p>
                </div>
                <div className="p-3 rounded-2xl bg-primary/5 border border-primary/10">
                  <p className="text-[10px] text-muted-foreground uppercase font-bold mb-1">Timezone</p>
                  <p className="font-bold text-sm flex items-center gap-1"><Clock className="h-3 w-3" /> IST (UTC+5:30)</p>
                </div>
              </div>
            </div>
            <div className="relative h-48 md:h-full">
              <img 
                src={`https://picsum.photos/seed/${trip.meta?.destination}/600/400`} 
                alt={trip.meta?.destination} 
                className="absolute inset-0 w-full h-full object-cover"
                data-ai-hint="destination landscape"
              />
              <div className="absolute inset-0 bg-gradient-to-t md:bg-gradient-to-l from-background via-transparent to-transparent" />
            </div>
          </div>
        </CardContent>
      </Card>

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
        <div className="lg:col-span-2 space-y-8">
          <Card className="glass-morphism border-primary/10">
            <CardHeader>
              <CardTitle className="font-headline flex items-center gap-2">
                <Sparkles className="h-5 w-5 text-primary" />
                Plan Highlights
              </CardTitle>
              <CardDescription>A simplified summary of your AI-curated journey.</CardDescription>
            </CardHeader>
            <CardContent>
              <p className="text-muted-foreground leading-relaxed mb-6 italic border-l-4 border-primary/30 pl-4">
                "{trip.overallTravelPlan || "An optimized plan focusing on your interests and current weather."}"
              </p>
              
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                <div className="flex items-start gap-4 p-4 rounded-2xl bg-white/5 border border-white/5">
                  <div className="h-10 w-10 rounded-xl bg-primary/20 flex items-center justify-center text-primary shrink-0">
                    <Hotel className="h-5 w-5" />
                  </div>
                  <div>
                    <h4 className="font-bold text-sm">Accommodation</h4>
                    <p className="text-xs text-muted-foreground mt-1">Recommended stays aligned with your budget slot.</p>
                  </div>
                </div>
                <div className="flex items-start gap-4 p-4 rounded-2xl bg-white/5 border border-white/5">
                  <div className="h-10 w-10 rounded-xl bg-primary/20 flex items-center justify-center text-primary shrink-0">
                    <Activity className="h-5 w-5" />
                  </div>
                  <div>
                    <h4 className="font-bold text-sm">Activities</h4>
                    <p className="text-xs text-muted-foreground mt-1">{trip.itinerary?.length ? trip.itinerary.length * 3 : 5}+ items planned across {trip.meta?.numberOfDays} days.</p>
                  </div>
                </div>
              </div>
            </CardContent>
          </Card>

          <Card className="glass-morphism border-primary/10">
            <CardHeader>
              <CardTitle className="flex items-center gap-2">
                <BarChart3 className="h-5 w-5 text-primary" />
                Budget Allocation
              </CardTitle>
              <CardDescription>Comparison between Upfront Bookings and Daily Expenses</CardDescription>
            </CardHeader>
            <CardContent>
              <ChartContainer config={chartConfig} className="h-[250px] w-full">
                <BarChart data={budgetSplitData}>
                  <CartesianGrid vertical={false} strokeDasharray="3 3" opacity={0.1} />
                  <XAxis
                    dataKey="name"
                    tickLine={false}
                    tickMargin={10}
                    axisLine={false}
                  />
                  <ChartTooltip content={<ChartTooltipContent hideLabel />} />
                  <Bar dataKey="amount" radius={8} barSize={60}>
                    {budgetSplitData.map((entry, index) => (
                      <Cell key={`cell-${index}`} fill={entry.color} />
                    ))}
                  </Bar>
                </BarChart>
              </ChartContainer>
            </CardContent>
          </Card>
        </div>

        <div className="space-y-8">
          <Card className="glass-morphism border-primary/10">
            <CardHeader>
              <CardTitle className="text-xl font-headline flex items-center gap-2">
                <MapPin className="h-5 w-5 text-primary" />
                Must Visit
              </CardTitle>
            </CardHeader>
            <CardContent className="space-y-4">
              {(trip.recommendedPlaces || []).slice(0, 3).map((place: string, i: number) => (
                <div key={i} className="flex items-center gap-4 group cursor-pointer hover:bg-white/5 p-2 rounded-xl transition-colors">
                  <img 
                    src={`https://picsum.photos/seed/place-${i}/200/200`} 
                    className="h-14 w-14 rounded-lg object-cover group-hover:scale-105 transition-transform" 
                    data-ai-hint="tourist spot"
                  />
                  <div className="flex-1">
                    <p className="font-bold text-sm line-clamp-1">{place}</p>
                    <p className="text-[10px] text-muted-foreground uppercase">Top Rated</p>
                  </div>
                  <ArrowRight className="h-4 w-4 text-primary opacity-0 group-hover:opacity-100 transition-all" />
                </div>
              ))}
            </CardContent>
          </Card>

          <Card className="glass-morphism border-primary/30 bg-primary/5 relative overflow-hidden group">
            <div className="absolute top-0 right-0 p-4 opacity-10 group-hover:opacity-20 transition-opacity">
               <Plane className="h-24 w-24 -rotate-12" />
            </div>
            <CardHeader>
              <CardTitle className="text-xl font-headline text-primary">Booking Agent</CardTitle>
              <CardDescription>Let our AI agents secure your flights and hotels automatically.</CardDescription>
            </CardHeader>
            <CardContent className="relative z-10">
              <Button asChild className="w-full bg-primary text-primary-foreground hover:bg-primary/90 rounded-xl shadow-lg shadow-primary/20">
                <Link href="/dashboard/bookings">Launch Agent</Link>
              </Button>
            </CardContent>
          </Card>
        </div>
      </div>
    </div>
  );
}
