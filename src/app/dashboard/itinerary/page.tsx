'use client';

import { useEffect, useState } from 'react';
import { Card, CardContent } from '@/components/ui/card';
import { Badge } from '@/components/ui/badge';
import { Separator } from '@/components/ui/separator';
import { 
  CloudSun, 
  MapPin, 
  Utensils, 
  Clock,
  CircleCheck,
  Calendar,
  Banknote,
  Sparkles,
  Zap,
  Info
} from 'lucide-react';

export default function ItineraryPage() {
  const [trip, setTrip] = useState<any>(null);

  useEffect(() => {
    const data = localStorage.getItem('currentTrip');
    if (data) {
      setTrip(JSON.parse(data));
    }
  }, []);

  if (!trip) return (
    <div className="flex flex-col items-center justify-center min-h-[50vh] text-center p-8 border-2 border-dashed border-primary/20 rounded-3xl">
      <Info className="h-12 w-12 text-muted-foreground mb-4" />
      <h2 className="text-xl font-bold">No Trip Plan Found</h2>
      <p className="text-muted-foreground mt-2">Start by creating a new plan in the Planner section.</p>
    </div>
  );

  return (
    <div className="max-w-5xl mx-auto space-y-12 pb-20">
      <div className="flex flex-col md:flex-row justify-between items-start md:items-end gap-6">
        <div className="space-y-2">
          <Badge variant="outline" className="border-primary/30 text-primary bg-primary/5 px-3 py-1 rounded-full uppercase tracking-widest text-[10px] font-bold">
            <Zap className="h-3 w-3 mr-1" /> AI Optimized Schedule
          </Badge>
          <h1 className="text-4xl font-headline font-bold">Trip Plan for {trip.meta?.destination}</h1>
          <p className="text-muted-foreground text-lg">A detailed breakdown of your {trip.meta?.numberOfDays}-day journey.</p>
        </div>
        <div className="bg-card/50 backdrop-blur-md border border-white/10 p-4 rounded-2xl flex items-center gap-4 shadow-xl">
          <div className="h-10 w-10 rounded-full bg-accent/20 flex items-center justify-center text-accent">
            <Banknote className="h-5 w-5" />
          </div>
          <div>
            <p className="text-[10px] uppercase font-bold text-muted-foreground">Total Plan Budget</p>
            <p className="text-xl font-headline font-bold text-primary">₹{trip.meta?.budget?.toLocaleString()}</p>
          </div>
        </div>
      </div>

      <div className="relative">
        {/* Timeline Stem */}
        <div className="absolute left-4 md:left-1/2 top-0 bottom-0 w-1 bg-gradient-to-b from-primary via-accent to-transparent -translate-x-1/2 hidden sm:block" />

        <div className="space-y-16">
          {trip.itinerary?.map((day: any, dayIdx: number) => (
            <div key={dayIdx} className="relative group">
              {/* Day Marker */}
              <div className="absolute left-4 md:left-1/2 -translate-x-1/2 z-10 hidden sm:flex items-center justify-center w-12 h-12 rounded-full border-4 border-background bg-primary text-primary-foreground shadow-2xl transition-transform group-hover:scale-110">
                <span className="font-headline font-bold text-lg">{day.day}</span>
              </div>

              <div className={`grid grid-cols-1 md:grid-cols-2 gap-8 items-start ${dayIdx % 2 === 0 ? '' : 'md:flex-row-reverse'}`}>
                {/* Content Side */}
                <div className={`${dayIdx % 2 === 0 ? 'md:pr-12' : 'md:order-2 md:pl-12'} pl-12 md:pl-0`}>
                  <Card className="glass-morphism border-white/5 overflow-hidden transition-all duration-300 hover:border-primary/30 shadow-2xl group-hover:translate-y-[-4px]">
                    <div className="bg-primary/5 p-6 border-b border-white/5">
                      <div className="flex justify-between items-start mb-2">
                        <div>
                          <p className="text-[10px] font-bold text-primary uppercase tracking-widest mb-1">Day {day.day}</p>
                          <h3 className="text-2xl font-headline font-bold">{day.theme || `Exploring ${trip.meta?.destination}`}</h3>
                        </div>
                        <Badge variant="outline" className="bg-background/80 backdrop-blur-sm border-white/10 text-xs py-1">
                          <CloudSun className="h-3 w-3 mr-1 text-yellow-500" />
                          {day.weatherForecast?.split('.')[0] || 'Clear Skies'}
                        </Badge>
                      </div>
                      <div className="flex items-center text-muted-foreground text-xs gap-2">
                        <Calendar className="h-3 w-3" />
                        {day.date}
                      </div>
                    </div>

                    <CardContent className="p-6 space-y-8">
                      <div className="space-y-4">
                        <h4 className="text-xs font-bold uppercase tracking-widest text-accent flex items-center gap-2">
                          <Clock className="h-3.5 w-3.5" /> Scheduled Activities
                        </h4>
                        <div className="grid grid-cols-1 gap-3">
                          {day.activities?.map((act: string, i: number) => (
                            <div key={i} className="flex gap-4 p-4 rounded-xl bg-white/5 border border-white/5 hover:bg-white/10 transition-colors group/act">
                              <div className="h-6 w-6 rounded-full bg-primary/20 flex items-center justify-center text-primary shrink-0 mt-0.5 group-hover/act:bg-primary group-hover/act:text-primary-foreground transition-colors">
                                <CircleCheck className="h-4 w-4" />
                              </div>
                              <span className="text-sm leading-relaxed">{act}</span>
                            </div>
                          ))}
                        </div>
                      </div>

                      <Separator className="bg-white/5" />

                      <div className="grid grid-cols-1 sm:grid-cols-2 gap-8">
                        <div className="space-y-4">
                          <h4 className="text-xs font-bold uppercase tracking-widest text-accent flex items-center gap-2">
                            <Utensils className="h-3.5 w-3.5" /> Culinary Stops
                          </h4>
                          <ul className="space-y-3">
                            {day.foodSuggestions?.map((food: string, i: number) => (
                              <li key={i} className="flex items-center gap-3 text-sm text-muted-foreground">
                                <div className="h-1.5 w-1.5 bg-primary/50 rounded-full" />
                                {food}
                              </li>
                            ))}
                          </ul>
                        </div>
                        <div className="space-y-4">
                          <h4 className="text-xs font-bold uppercase tracking-widest text-accent flex items-center gap-2">
                            <Banknote className="h-3.5 w-3.5" /> Est. Spend
                          </h4>
                          <div className="p-4 rounded-2xl bg-accent/5 border border-accent/10">
                            <p className="text-2xl font-headline font-bold text-accent">₹{day.estimatedDayCost?.toLocaleString()}</p>
                            <p className="text-[10px] text-muted-foreground mt-1">Slot 2 Allocation (Daily)</p>
                          </div>
                        </div>
                      </div>
                    </CardContent>
                  </Card>
                </div>

                {/* Visual Side (Hidden on Mobile) */}
                <div className={`hidden md:block ${dayIdx % 2 === 0 ? 'pl-12' : 'md:order-1 pr-12'}`}>
                  <div className="relative h-64 rounded-3xl overflow-hidden shadow-2xl transition-transform duration-500 hover:scale-[1.02]">
                    <img 
                      src={`https://picsum.photos/seed/day-${dayIdx}-${trip.meta?.destination}/600/400`} 
                      alt={`Day ${day.day} visual`}
                      className="absolute inset-0 w-full h-full object-cover grayscale-[0.2] hover:grayscale-0 transition-all"
                      data-ai-hint="destination activity"
                    />
                    <div className="absolute inset-0 bg-gradient-to-t from-background/90 via-background/20 to-transparent" />
                    <div className="absolute bottom-6 left-6 right-6">
                      <div className="flex items-center gap-2 text-white/80 mb-2">
                        <MapPin className="h-4 w-4" />
                        <span className="text-sm font-bold tracking-wide uppercase">{trip.meta?.destination}</span>
                      </div>
                      <p className="text-xs text-white/60 line-clamp-2 italic">
                        "Your AI agent has optimized this route for minimal travel time and maximum experience."
                      </p>
                    </div>
                  </div>
                </div>
              </div>
            </div>
          ))}
        </div>
      </div>

      {/* End of Journey Card */}
      <div className="pt-12 flex justify-center">
        <Card className="glass-morphism border-primary/20 bg-primary/5 p-8 max-w-lg w-full text-center space-y-4 rounded-[40px]">
          <div className="h-16 w-16 bg-primary/20 rounded-full flex items-center justify-center text-primary mx-auto mb-2">
            <Sparkles className="h-8 w-8" />
          </div>
          <h3 className="text-2xl font-headline font-bold">End of Optimized Journey</h3>
          <p className="text-muted-foreground">This plan is ready for execution. Use the Booking Agent to secure your rates.</p>
          <div className="pt-4">
             <Badge variant="outline" className="border-green-500/30 text-green-500 bg-green-500/5 px-4 py-2">
                100% Market Validated
             </Badge>
          </div>
        </Card>
      </div>
    </div>
  );
}
