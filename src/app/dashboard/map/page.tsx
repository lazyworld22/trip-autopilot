'use client';

import { useEffect, useState } from 'react';
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from '@/components/ui/card';
import { Badge } from '@/components/ui/badge';
import { Button } from '@/components/ui/button';
import { 
  Navigation, 
  Fuel, 
  Map as MapIcon, 
  Clock, 
  ShieldAlert,
  Coffee,
  LocateFixed,
  MapPin
} from 'lucide-react';

export default function MapPage() {
  const [trip, setTrip] = useState<any>(null);

  useEffect(() => {
    const data = localStorage.getItem('currentTrip');
    if (data) {
      setTrip(JSON.parse(data));
    }
  }, []);

  if (!trip) return null;

  return (
    <div className="max-w-7xl mx-auto space-y-8">
      <div className="flex justify-between items-center">
        <div>
          <h1 className="text-3xl font-headline font-bold">Route & Navigation</h1>
          <p className="text-muted-foreground">Real-time route optimization for your road trip.</p>
        </div>
        <div className="flex gap-2">
          <Button variant="outline" className="rounded-full">
            <LocateFixed className="mr-2 h-4 w-4" /> Current Location
          </Button>
          <Button className="bg-primary rounded-full">
            <Navigation className="mr-2 h-4 w-4" /> Start Navigation
          </Button>
        </div>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-4 gap-8">
        <div className="lg:col-span-3">
          <Card className="glass-morphism overflow-hidden relative min-h-[600px] border-primary/20">
            {/* Simulated Map View */}
            <div className="absolute inset-0 bg-[#0a0c10]">
               <img 
                 src="https://picsum.photos/seed/map/1200/800" 
                 alt="Simulated Route Map" 
                 className="w-full h-full object-cover opacity-50 contrast-125"
                 data-ai-hint="dark map"
               />
               {/* Simulated Route Line */}
               <svg className="absolute inset-0 w-full h-full pointer-events-none" viewBox="0 0 1000 600">
                  <path d="M100 100 Q 300 150 400 300 T 800 500" fill="none" stroke="#6699CC" strokeWidth="6" strokeLinecap="round" strokeDasharray="12 8" />
                  <circle cx="100" cy="100" r="8" fill="#7DE8E8" />
                  <circle cx="800" cy="500" r="10" fill="#EF4444" />
               </svg>
            </div>
            
            <div className="absolute top-4 left-4 flex flex-col gap-2">
               <Badge className="bg-background/80 backdrop-blur-md text-foreground border-none px-3 py-1.5 shadow-xl">
                  Next Stop: Crystal Falls (45 mins)
               </Badge>
               <Badge variant="outline" className="bg-background/80 backdrop-blur-md text-orange-400 border-orange-400/50 px-3 py-1.5 shadow-xl">
                  <ShieldAlert className="h-3 w-3 mr-2" /> Traffic Heavy on Route 66
               </Badge>
            </div>

            <div className="absolute bottom-4 right-4 space-y-2">
                <Button size="icon" className="bg-background/80 backdrop-blur-md text-foreground rounded-full h-12 w-12 border border-white/10 hover:bg-white/20">
                   <Plus className="h-6 w-6" />
                </Button>
                <Button size="icon" className="bg-background/80 backdrop-blur-md text-foreground rounded-full h-12 w-12 border border-white/10 hover:bg-white/20">
                   <Minus className="h-6 w-6" />
                </Button>
            </div>
          </Card>
        </div>

        <div className="space-y-6">
          <Card className="glass-morphism">
            <CardHeader>
              <CardTitle className="text-xl">Road Trip Stats</CardTitle>
            </CardHeader>
            <CardContent className="space-y-6">
               <div className="flex items-center gap-4">
                  <div className="p-3 bg-primary/20 rounded-xl">
                     <MapIcon className="h-5 w-5 text-primary" />
                  </div>
                  <div>
                    <p className="text-xs text-muted-foreground">Total Distance</p>
                    <p className="font-bold">842 KM</p>
                  </div>
               </div>
               <div className="flex items-center gap-4">
                  <div className="p-3 bg-accent/20 rounded-xl">
                     <Clock className="h-5 w-5 text-accent" />
                  </div>
                  <div>
                    <p className="text-xs text-muted-foreground">Travel Time</p>
                    <p className="font-bold">12h 45m</p>
                  </div>
               </div>
               <div className="flex items-center gap-4">
                  <div className="p-3 bg-primary/20 rounded-xl">
                     <Fuel className="h-5 w-5 text-primary" />
                  </div>
                  <div>
                    <p className="text-xs text-muted-foreground">Est. Fuel Cost</p>
                    <p className="font-bold">$125.00</p>
                  </div>
               </div>
            </CardContent>
          </Card>

          <Card className="glass-morphism">
            <CardHeader>
              <CardTitle className="text-xl">Suggested Stops</CardTitle>
              <CardDescription>Top rated places along your route.</CardDescription>
            </CardHeader>
            <CardContent className="space-y-4">
               <div className="flex items-center gap-3 p-2 rounded-xl border border-white/5 hover:bg-white/5 cursor-pointer">
                  <Coffee className="h-5 w-5 text-accent" />
                  <div>
                    <p className="text-sm font-medium">Starline Cafe</p>
                    <p className="text-[10px] text-muted-foreground">In 12 KM • Coffee & Snacks</p>
                  </div>
               </div>
               <div className="flex items-center gap-3 p-2 rounded-xl border border-white/5 hover:bg-white/5 cursor-pointer">
                  <MapPin className="h-5 w-5 text-primary" />
                  <div>
                    <p className="text-sm font-medium">Mountain Viewpoint</p>
                    <p className="text-[10px] text-muted-foreground">In 54 KM • Scenic View</p>
                  </div>
               </div>
               <div className="flex items-center gap-3 p-2 rounded-xl border border-white/5 hover:bg-white/5 cursor-pointer">
                  <Fuel className="h-5 w-5 text-accent" />
                  <div>
                    <p className="text-sm font-medium">Eco Gas Station</p>
                    <p className="text-[10px] text-muted-foreground">In 102 KM • Restrooms Available</p>
                  </div>
               </div>
            </CardContent>
          </Card>
        </div>
      </div>
    </div>
  );
}

function Plus(props: any) {
  return <svg {...props} xmlns="http://www.w3.org/2000/svg" width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"><path d="M5 12h14"/><path d="M12 5v14"/></svg>;
}

function Minus(props: any) {
  return <svg {...props} xmlns="http://www.w3.org/2000/svg" width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"><path d="M5 12h14"/></svg>;
}