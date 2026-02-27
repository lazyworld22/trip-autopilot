'use client';

import { useEffect, useState } from 'react';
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
  Loader2,
  Navigation
} from 'lucide-react';
import Link from 'next/link';
import { useUser, useFirestore, useCollection, useMemoFirebase } from '@/firebase';
import { collection, query, orderBy, limit } from 'firebase/firestore';

export default function TripPlanPage() {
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
        <Loader2 className="h-10 w-10 animate-spin text-primary" />
      </div>
    );
  }

  if (!trip) return (
    <div className="flex flex-col items-center justify-center min-h-[50vh] text-center p-12 border-2 border-dashed border-primary/20 rounded-[3rem] bg-primary/5">
      <div className="h-20 w-20 rounded-3xl bg-primary/10 flex items-center justify-center mb-8">
         <Navigation className="h-10 w-10 text-primary animate-pulse" />
      </div>
      <h2 className="text-3xl font-headline font-bold">No Active Mission Memory</h2>
      <p className="text-muted-foreground mt-4 text-lg max-w-md">Your neural map is empty. Initialize the planner to generate your next day-wise mission.</p>
      <Button asChild size="lg" className="mt-8 rounded-full px-10 shadow-xl shadow-primary/20 h-12">
        <Link href="/planner">Launch Planner</Link>
      </Button>
    </div>
  );

  return (
    <div className="max-w-5xl mx-auto space-y-12 pb-24">
      {/* Header Section */}
      <div className="flex flex-col md:flex-row justify-between items-start md:items-end gap-8">
        <div className="space-y-3">
          <Badge variant="outline" className="border-accent/30 text-accent bg-accent/5 px-4 py-1 rounded-full uppercase tracking-[0.2em] text-[10px] font-bold">
            <Zap className="h-3 w-3 mr-2" /> Mission Timeline
          </Badge>
          <h1 className="text-5xl font-headline font-bold tracking-tight">
            Journey Plan: <span className="gradient-text">{trip.meta?.destination}</span>
          </h1>
          <p className="text-muted-foreground text-xl max-w-2xl font-medium">A day-wise tactical overview of your journey memory and allocated resources.</p>
        </div>
        <div className="flex flex-col gap-4">
          <div className="glass-morphism border-white/10 p-5 rounded-[2rem] flex items-center gap-5 shadow-2xl min-w-[240px]">
            <div className="h-12 w-12 rounded-2xl bg-primary/20 flex items-center justify-center text-primary shadow-inner">
              <Banknote className="h-6 w-6" />
            </div>
            <div>
              <p className="text-[10px] uppercase font-bold text-muted-foreground tracking-widest">Mission Budget</p>
              <p className="text-2xl font-headline font-bold text-primary">₹{trip.meta?.budget?.toLocaleString()}</p>
            </div>
          </div>
          <Button asChild variant="outline" className="rounded-full border-primary/30 hover:bg-primary/5 gap-3 h-12 text-base font-bold shadow-lg bg-background/50">
            <Link href="/dashboard">
              <RefreshCw className="h-5 w-5 text-primary" />
              Modify Mission Parameters
            </Link>
          </Button>
        </div>
      </div>

      {/* Compressed Day-wise Accordion */}
      <Card className="glass-morphism border-primary/10 overflow-hidden shadow-3xl rounded-[2.5rem] border-none">
        <Accordion type="single" collapsible defaultValue="day-1" className="w-full">
          {trip.itinerary?.map((day: any, dayIdx: number) => (
            <AccordionItem key={dayIdx} value={`day-${day.day}`} className="border-b border-white/5 last:border-0">
              <AccordionTrigger className="px-8 py-8 hover:no-underline hover:bg-white/[0.02] transition-all group">
                <div className="flex items-center gap-8 text-left">
                  <div className="flex flex-col items-center justify-center h-16 w-16 rounded-3xl bg-primary text-primary-foreground shadow-xl shrink-0 group-data-[state=open]:scale-110 group-data-[state=open]:rotate-3 transition-all duration-500">
                    <span className="text-[10px] uppercase font-bold opacity-80 leading-none mb-1 tracking-tighter">Day</span>
                    <span className="text-2xl font-headline font-bold leading-none">{day.day}</span>
                  </div>
                  <div className="space-y-2">
                    <h3 className="text-2xl font-headline font-bold group-data-[state=open]:text-accent transition-colors">
                      {day.theme || `Tactical Phase: ${trip.meta?.destination}`}
                    </h3>
                    <div className="flex items-center gap-6 text-sm text-muted-foreground font-semibold">
                      <span className="flex items-center gap-2">
                        <Calendar className="h-4 w-4 text-primary" /> {day.date}
                      </span>
                      <div className="h-1 w-1 rounded-full bg-muted-foreground/30" />
                      <span className="flex items-center gap-2">
                        <CloudSun className="h-4 w-4 text-yellow-500" /> {day.weatherForecast?.split('.')[0] || 'Optimal Conditions'}
                      </span>
                    </div>
                  </div>
                </div>
              </AccordionTrigger>
              <AccordionContent className="px-8 pb-12 pt-4">
                <div className="grid grid-cols-1 lg:grid-cols-12 gap-10 mt-6">
                  {/* Left: Resource Allocation & Visuals */}
                  <div className="lg:col-span-4 space-y-6">
                    <div className="relative aspect-[4/3] rounded-[2rem] overflow-hidden border border-white/10 shadow-2xl group/img">
                      <img 
                        src={`https://picsum.photos/seed/day-plan-${dayIdx}-${trip.meta?.destination}/800/600`} 
                        alt={`Day ${day.day} visual`}
                        className="absolute inset-0 w-full h-full object-cover transition-transform duration-700 group-hover/img:scale-110"
                        data-ai-hint="scenic activity"
                      />
                      <div className="absolute inset-0 bg-gradient-to-t from-background/90 via-transparent to-transparent" />
                      <div className="absolute bottom-5 left-5 flex items-center gap-3 text-xs font-bold text-white drop-shadow-lg">
                        <MapPin className="h-4 w-4 text-accent" /> {trip.meta?.destination} Sector
                      </div>
                    </div>
                    <div className="p-6 rounded-[2rem] bg-accent/5 border border-accent/10 shadow-inner group/spend">
                      <p className="text-[10px] uppercase font-bold text-muted-foreground mb-2 tracking-[0.2em]">Resource Allocation (Slot 2)</p>
                      <div className="flex items-baseline gap-2">
                         <p className="text-3xl font-headline font-bold text-accent group-hover:scale-105 transition-transform">₹{day.estimatedDayCost?.toLocaleString()}</p>
                         <span className="text-[10px] text-muted-foreground font-bold uppercase">Daily Limit</span>
                      </div>
                    </div>
                  </div>

                  {/* Middle: Mission Activities */}
                  <div className="lg:col-span-8 space-y-10">
                    <div className="space-y-6">
                      <div className="flex items-center justify-between">
                        <h4 className="text-xs font-bold uppercase tracking-[0.3em] text-primary flex items-center gap-3">
                          <Clock className="h-4 w-4" /> Tactical Activity Timeline
                        </h4>
                        <Badge variant="outline" className="border-primary/20 text-[10px] text-primary font-bold">{day.activities?.length || 0} Sequences</Badge>
                      </div>
                      <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                        {day.activities?.map((act: string, i: number) => (
                          <div key={i} className="flex gap-4 p-5 rounded-2xl bg-white/[0.03] border border-white/5 hover:border-primary/30 transition-all group/item hover:bg-white/[0.05] shadow-sm">
                            <div className="h-8 w-8 rounded-xl bg-primary/10 flex items-center justify-center shrink-0 group-hover/item:bg-primary group-hover/item:text-primary-foreground transition-all duration-300">
                               <CircleCheck className="h-4 w-4" />
                            </div>
                            <span className="text-sm font-medium text-muted-foreground group-hover/item:text-foreground transition-colors leading-relaxed">{act}</span>
                          </div>
                        ))}
                      </div>
                    </div>

                    <Separator className="bg-white/5" />

                    <div className="space-y-6">
                      <h4 className="text-xs font-bold uppercase tracking-[0.3em] text-accent flex items-center gap-3">
                        <Utensils className="h-4 w-4" /> Culinary Intelligence
                      </h4>
                      <div className="flex flex-wrap gap-3">
                        {day.foodSuggestions?.map((food: string, i: number) => (
                          <div key={i} className="flex items-center gap-2 px-4 py-2 rounded-full bg-accent/5 border border-accent/10 text-xs font-bold text-accent/90 hover:bg-accent/10 transition-colors cursor-default">
                             <Sparkles className="h-3 w-3" />
                             {food}
                          </div>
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
      <div className="pt-12 flex justify-center">
        <Card className="glass-morphism border-primary/20 bg-primary/5 p-12 max-w-2xl w-full text-center space-y-6 rounded-[3rem] shadow-3xl relative overflow-hidden group">
          <div className="absolute -top-10 -left-10 opacity-5 group-hover:opacity-10 transition-opacity rotate-12">
             <Sparkles className="h-40 w-40" />
          </div>
          <div className="h-20 w-20 bg-primary/20 rounded-[2rem] flex items-center justify-center text-primary mx-auto mb-4 shadow-xl group-hover:scale-110 transition-transform duration-500">
            <Sparkles className="h-10 w-10" />
          </div>
          <h3 className="text-3xl font-headline font-bold">Mission Memory Finalized</h3>
          <p className="text-muted-foreground text-lg font-medium leading-relaxed">
            Your {trip.meta?.numberOfDays}-day tactical trip plan is synchronized with persistent cloud storage. Launch the Booking Agent to secure audited rates and complete your deployment.
          </p>
          <div className="pt-6 flex justify-center gap-4">
             <Badge variant="outline" className="border-green-500/30 text-green-500 bg-green-500/5 px-6 py-2.5 font-bold flex items-center gap-3 text-sm rounded-full">
                <CircleCheck className="h-5 w-5" /> Audited & Validated Memory
             </Badge>
          </div>
          <div className="pt-4 flex justify-center">
             <Button asChild size="lg" className="rounded-full px-12 h-14 text-lg shadow-xl shadow-primary/20">
                <Link href="/dashboard/bookings">Launch Booking Sequence</Link>
             </Button>
          </div>
        </Card>
      </div>
    </div>
  );
}