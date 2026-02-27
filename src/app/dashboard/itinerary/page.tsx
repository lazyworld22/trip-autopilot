
'use client';

import { useEffect, useState } from 'react';
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from '@/components/ui/card';
import { Badge } from '@/components/ui/badge';
import { Separator } from '@/components/ui/separator';
import { 
  CloudSun, 
  MapPin, 
  Utensils, 
  Clock,
  CircleCheck,
  Calendar,
  DollarSign
} from 'lucide-react';

export default function ItineraryPage() {
  const [trip, setTrip] = useState<any>(null);

  useEffect(() => {
    const data = localStorage.getItem('currentTrip');
    if (data) {
      setTrip(JSON.parse(data));
    }
  }, []);

  if (!trip) return null;

  return (
    <div className="max-w-4xl mx-auto space-y-8">
      <div>
        <h1 className="text-3xl font-headline font-bold">Trip Itinerary</h1>
        <p className="text-muted-foreground">Optimized day-by-day travel plan curated by AI.</p>
      </div>

      <div className="space-y-8 relative before:absolute before:inset-0 before:ml-5 before:-translate-x-px md:before:mx-auto md:before:translate-x-0 before:h-full before:w-0.5 before:bg-gradient-to-b before:from-primary before:via-accent before:to-transparent">
        {trip.itinerary?.map((day: any, dayIdx: number) => (
          <div key={dayIdx} className="relative flex items-start justify-between md:justify-normal md:odd:flex-row-reverse group">
            {/* Dot */}
            <div className="flex items-center justify-center w-10 h-10 rounded-full border border-primary bg-background text-primary shadow shrink-0 md:order-1 md:group-odd:-translate-x-1/2 md:group-even:translate-x-1/2 absolute left-0 md:left-1/2 -translate-x-1/2 md:-translate-x-1/2">
              <span className="font-bold text-xs">{day.day}</span>
            </div>

            {/* Card Content */}
            <div className="w-[calc(100%-4rem)] md:w-[calc(50%-2.5rem)] ml-12 md:ml-0 p-4 md:p-6 rounded-2xl border border-white/10 glass-morphism shadow-xl transition-all duration-300 hover:border-accent/30">
              <div className="flex flex-col sm:flex-row sm:items-center justify-between mb-4 gap-2">
                <div>
                  <h3 className="text-xl font-headline font-bold">Day {day.day}</h3>
                  <div className="flex items-center text-muted-foreground text-sm gap-2">
                    <Calendar className="h-4 w-4" />
                    {day.date}
                  </div>
                </div>
                <Badge variant="outline" className="w-fit h-fit border-primary/30 text-primary">
                  <CloudSun className="h-3 w-3 mr-1" />
                  {day.weatherForecast?.split('.')[0] || 'Sunny'}
                </Badge>
              </div>

              <div className="space-y-6">
                <div>
                  <h4 className="text-sm font-semibold uppercase tracking-wider text-accent mb-3 flex items-center gap-2">
                    <Clock className="h-4 w-4" /> Activities
                  </h4>
                  <div className="space-y-3">
                    {day.activities?.map((act: string, i: number) => (
                      <div key={i} className="flex gap-3 p-3 bg-white/5 rounded-xl border border-white/5 hover:bg-white/10 transition-colors">
                        <CircleCheck className="h-5 w-5 text-primary shrink-0" />
                        <span className="text-sm">{act}</span>
                      </div>
                    ))}
                  </div>
                </div>

                <Separator className="bg-white/10" />

                <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                  <div>
                    <h4 className="text-sm font-semibold uppercase tracking-wider text-accent mb-3 flex items-center gap-2">
                      <Utensils className="h-4 w-4" /> Food
                    </h4>
                    <ul className="space-y-1 text-sm text-muted-foreground">
                      {day.foodSuggestions?.map((food: string, i: number) => (
                        <li key={i} className="flex items-center gap-2">
                          <span className="h-1 w-1 bg-accent rounded-full" />
                          {food}
                        </li>
                      ))}
                    </ul>
                  </div>
                  <div>
                    <h4 className="text-sm font-semibold uppercase tracking-wider text-accent mb-3 flex items-center gap-2">
                      <DollarSign className="h-4 w-4" /> Estimated Cost
                    </h4>
                    <p className="text-lg font-bold">${day.estimatedDayCost || '150'}</p>
                    <p className="text-xs text-muted-foreground">Includes transport & meals</p>
                  </div>
                </div>
              </div>
            </div>
          </div>
        ))}
      </div>
    </div>
  );
}
