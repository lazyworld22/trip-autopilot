'use client';

import { useEffect, useState, useMemo } from 'react';
import { Card, CardContent } from '@/components/ui/card';
import { Badge } from '@/components/ui/badge';
import { Separator } from '@/components/ui/separator';
import { Button } from '@/components/ui/button';
import {
  Accordion,
  AccordionContent,
  AccordionItem,
  AccordionTrigger,
} from '@/components/ui/accordion';
import {
  CloudSun,
  Utensils,
  Clock,
  CircleCheck,
  Calendar,
  Banknote,
  Sparkles,
  Zap,
  Info,
  MapPin,
  RefreshCw,
  Loader2
} from 'lucide-react';
import Link from 'next/link';
import { useUser, useFirestore, useCollection, useMemoFirebase } from '@/firebase';
import { collection, query, orderBy, limit } from 'firebase/firestore';

export default function ItineraryPage() {
  const { user } = useUser();
  const db = useFirestore();

  const [trip, setTrip] = useState<any>(null);
  const [isMemoryLoaded, setIsMemoryLoaded] = useState(false);

  // Persistent Trip Memory Query
  const tripsQuery = useMemoFirebase(() => {
    if (!db || !user) return null;
    return query(
      collection(db, 'users', user.uid, 'trips'),
      orderBy('updatedAt', 'desc'),
      limit(1)
    );
  }, [db, user]);

  const { data: tripsData, isLoading: isTripsLoading } = useCollection(tripsQuery);
  
  // Sync trip memory after mount to avoid hydration mismatch
  useEffect(() => {
    if (!isTripsLoading) {
      if (tripsData && tripsData.length > 0) {
        setTrip(tripsData[0]);
      } else {
        const localData = localStorage.getItem('currentTrip');
        if (localData) {
          try {
            setTrip(JSON.parse(localData));
          } catch (e) {
            console.error("Failed to parse local trip data", e);
          }
        }
      }
      setIsMemoryLoaded(true);
    }
  }, [tripsData, isTripsLoading]);

  if (isTripsLoading || !isMemoryLoaded) {
    return (
      <div className="flex items-center justify-center min-h-[50vh]">
        <Loader2 className="h-8 w-8 animate-spin text-primary" />
      </div>
    );
  }

  if (!trip) return (
    <div className="flex flex-col items-center justify-center min-h-[50vh] text-center p-8 border-2 border-dashed border-primary/20 rounded-3xl">
      <Info className="h-12 w-12 text-muted-foreground mb-4" />
      <h2 className="text-xl font-bold">No Trip Plan Found in Memory</h2>
      <p className="text-muted-foreground mt-2">Start by creating a new plan in the Planner section.</p>
      <Button asChild className="mt-4 rounded-full">
        <Link href="/planner">Go to Planner</Link>
      </Button>
    </div>
  );

  return (
    <div className="max-w-4xl mx-auto space-y-10 pb-20">
      {/* Header Section */}
      <div className="flex flex-col md:flex-row justify-between items-start md:items-end gap-6">
        <div className="space-y-2">
          <Badge variant="outline" className="border-primary/30 text-primary bg-primary/5 px-3 py-1 rounded-full uppercase tracking-widest text-[10px] font-bold">
            <Zap className="h-3 w-3 mr-1" /> Compressed Trip View
          </Badge>
          <h1 className="text-4xl font-headline font-bold">Trip Plan for {trip.meta?.destination}</h1>
          <p className="text-muted-foreground text-lg">A day-wise overview of your journey memory.</p>
        </div>
        <div className="flex flex-col gap-3">
          <div className="bg-card/50 backdrop-blur-md border border-white/10 p-4 rounded-2xl flex items-center gap-4 shadow-xl">
            <div className="h-10 w-10 rounded-full bg-accent/20 flex items-center justify-center text-accent">
              <Banknote className="h-5 w-5" />
            </div>
            <div>
              <p className="text-[10px] uppercase font-bold text-muted-foreground">Total Budget</p>
              <p className="text-xl font-headline font-bold text-primary">₹{trip.meta?.budget?.toLocaleString()}</p>
            </div>
          </div>
          <Button asChild variant="outline" className="rounded-full border-primary/30 hover:bg-primary/5 gap-2 h-10">
            <Link href="/dashboard">
              <RefreshCw className="h-4 w-4" />
              Modify Plan on Dashboard
            </Link>
          </Button>
        </div>
      </div>

      {/* Compressed Day-wise Accordion */}
      <Card className="glass-morphism border-primary/10 overflow-hidden shadow-2xl">
        <Accordion type="single" collapsible defaultValue="day-1" className="w-full">
          {trip.itinerary?.map((day: any, dayIdx: number) => (
            <AccordionItem key={dayIdx} value={`day-${day.day}`} className="border-b border-white/5 last:border-0">
              <AccordionTrigger className="px-6 py-5 hover:no-underline hover:bg-white/5 transition-all group">
                <div className="flex items-center gap-6 text-left">
                  <div className="flex flex-col items-center justify-center h-12 w-12 rounded-xl bg-primary text-primary-foreground shadow-lg shrink-0 group-data-[state=open]:scale-110 transition-transform">
                    <span className="text-[10px] uppercase font-bold opacity-70 leading-none mb-0.5">Day</span>
                    <span className="text-xl font-headline font-bold leading-none">{day.day}</span>
                  </div>
                  <div>
                    <h3 className="text-xl font-headline font-bold group-data-[state=open]:text-primary transition-colors">
                      {day.theme || `Exploring ${trip.meta?.destination}`}
                    </h3>
                    <div className="flex items-center gap-4 mt-1 text-xs text-muted-foreground font-medium">
                      <span className="flex items-center gap-1.5">
                        <Calendar className="h-3 w-3" /> {day.date}
                      </span>
                      <span className="flex items-center gap-1.5">
                        <CloudSun className="h-3 w-3 text-yellow-500" /> {day.weatherForecast?.split('.')[0] || 'Clear'}
                      </span>
                    </div>
                  </div>
                </div>
              </AccordionTrigger>
              <AccordionContent className="px-6 pb-8 pt-2">
                <div className="grid grid-cols-1 lg:grid-cols-3 gap-8 mt-4">
                  {/* Left: Visual & Details */}
                  <div className="lg:col-span-1 space-y-4">
                    <div className="relative h-40 rounded-2xl overflow-hidden border border-white/10 shadow-lg">
                      <img 
                        src={`https://picsum.photos/seed/day-${dayIdx}-${trip.meta?.destination}/400/300`} 
                        alt={`Day ${day.day} visual`}
                        className="absolute inset-0 w-full h-full object-cover"
                        data-ai-hint="travel activity"
                      />
                      <div className="absolute inset-0 bg-gradient-to-t from-background/80 to-transparent" />
                      <div className="absolute bottom-3 left-3 flex items-center gap-2 text-[10px] font-bold text-white/90">
                        <MapPin className="h-3 w-3" /> {trip.meta?.destination}
                      </div>
                    </div>
                    <div className="p-4 rounded-2xl bg-accent/5 border border-accent/10">
                      <p className="text-[10px] uppercase font-bold text-muted-foreground mb-1">Daily Spend Allocation</p>
                      <p className="text-2xl font-headline font-bold text-accent">₹{day.estimatedDayCost?.toLocaleString()}</p>
                    </div>
                  </div>

                  {/* Middle: Activities */}
                  <div className="lg:col-span-2 space-y-6">
                    <div className="space-y-4">
                      <h4 className="text-[10px] font-bold uppercase tracking-widest text-primary flex items-center gap-2">
                        <Clock className="h-3 w-3" /> Activity Timeline
                      </h4>
                      <div className="space-y-3">
                        {day.activities?.map((act: string, i: number) => (
                          <div key={i} className="flex gap-3 p-3 rounded-xl bg-white/5 border border-white/5 hover:border-primary/20 transition-all group/item">
                            <CircleCheck className="h-4 w-4 text-primary shrink-0 mt-0.5 group-hover/item:scale-110 transition-transform" />
                            <span className="text-sm text-muted-foreground group-hover/item:text-foreground transition-colors leading-relaxed">{act}</span>
                          </div>
                        ))}
                      </div>
                    </div>

                    <Separator className="bg-white/5" />

                    <div className="space-y-3">
                      <h4 className="text-[10px] font-bold uppercase tracking-widest text-accent flex items-center gap-2">
                        <Utensils className="h-3 w-3" /> Food & Dining
                      </h4>
                      <div className="flex flex-wrap gap-2">
                        {day.foodSuggestions?.map((food: string, i: number) => (
                          <Badge key={i} variant="secondary" className="bg-white/5 border-white/10 text-[10px] px-2 py-1 hover:bg-white/10 cursor-default">
                            {food}
                          </Badge>
                        ))}
                      </div>
                    </div>
                  </div>
                </div>
              </AccordionContent>
            </AccordionItem>
          ))}
        </Accordion>
      </Card>

      {/* Final Summary Card */}
      <div className="pt-8 flex justify-center">
        <Card className="glass-morphism border-primary/20 bg-primary/5 p-8 max-w-lg w-full text-center space-y-4 rounded-[40px] shadow-2xl">
          <div className="h-16 w-16 bg-primary/20 rounded-full flex items-center justify-center text-primary mx-auto mb-2">
            <Sparkles className="h-8 w-8" />
          </div>
          <h3 className="text-2xl font-headline font-bold">Plan Finalized</h3>
          <p className="text-muted-foreground text-sm">Your {trip.meta?.numberOfDays}-day compressed plan is ready in persistent storage. Head to the Booking Agent to secure your rates.</p>
          <div className="pt-2 flex justify-center">
             <Badge variant="outline" className="border-green-500/30 text-green-500 bg-green-500/5 px-4 py-2 font-bold flex items-center gap-2">
                <CircleCheck className="h-4 w-4" /> 100% Validated Memory
             </Badge>
          </div>
        </Card>
      </div>
    </div>
  );
}
