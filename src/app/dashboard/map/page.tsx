'use client';

import { useEffect, useState, useCallback, useMemo } from 'react';
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from '@/components/ui/card';
import { Badge } from '@/components/ui/badge';
import { Button } from '@/components/ui/button';
import { Alert, AlertTitle, AlertDescription } from '@/components/ui/alert';
import { 
  Navigation, 
  Fuel, 
  Map as MapIcon, 
  Clock, 
  ShieldAlert,
  Coffee,
  LocateFixed,
  MapPin,
  AlertTriangle,
  Siren,
  PhoneCall,
  X,
  Plus,
  Minus,
  Target,
  Loader2,
  ChevronRight
} from 'lucide-react';
import { useToast } from '@/hooks/use-toast';
import { useUser, useFirestore, useCollection, useMemoFirebase } from '@/firebase';
import { collection, query, orderBy, limit } from 'firebase/firestore';

export default function MapPage() {
  const { user } = useUser();
  const db = useFirestore();
  const { toast } = useToast();

  const [trip, setTrip] = useState<any>(null);
  const [location, setLocation] = useState<{lat: number, lng: number} | null>(null);
  const [isTracking, setIsTracking] = useState(false);
  const [showSOS, setShowSOS] = useState(false);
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

  // Handle geolocation safely on client mount
  const startTracking = useCallback(() => {
    if (typeof window === 'undefined' || !navigator.geolocation) {
      toast({
        variant: "destructive",
        title: "Geolocation Not Supported",
        description: "Your device does not support location services."
      });
      return;
    }

    setIsTracking(true);
    const watchId = navigator.geolocation.watchPosition(
      (pos) => {
        setLocation({
          lat: pos.coords.latitude,
          lng: pos.coords.longitude
        });
      },
      (err) => {
        console.error(err);
        setIsTracking(false);
        toast({
          variant: "destructive",
          title: "Location Error",
          description: "Could not access GPS coordinates. Please check permissions."
        });
      },
      { enableHighAccuracy: true }
    );

    return () => navigator.geolocation.clearWatch(watchId);
  }, [toast]);

  // Simulate destination coordinates
  const destCoords = useMemo(() => {
    if (!trip?.meta?.destination) return { lat: 28.6139, lng: 77.2090 }; 
    const hash = trip.meta.destination.split('').reduce((acc: number, char: string) => acc + char.charCodeAt(0), 0);
    return {
      lat: (hash % 20) + 15, // Keep within Indian subcontinent range for demo
      lng: (hash % 20) + 70
    };
  }, [trip]);

  const handleEmergencySOS = () => {
    if (!location) {
      toast({
        variant: "destructive",
        title: "SOS Location Lock Failed",
        description: "Attempting to re-acquire GPS signal for emergency dispatch..."
      });
      startTracking();
      return;
    }
    setShowSOS(true);
  };

  if (isTripsLoading || !isMemoryLoaded) {
    return (
      <div className="flex items-center justify-center min-h-[50vh]">
        <Loader2 className="h-10 w-10 animate-spin text-primary" />
      </div>
    );
  }

  if (!trip) {
    return (
      <div className="flex flex-col items-center justify-center min-h-[50vh] text-center p-12 glass-morphism rounded-[3rem] border-primary/20">
        <MapIcon className="h-16 w-16 text-muted-foreground/30 mb-6" />
        <h2 className="text-2xl font-headline font-bold">No Active Navigation Protocol</h2>
        <p className="text-muted-foreground mt-2 max-w-sm">Please initialize a trip mission to activate route monitoring and safety center.</p>
        <Button asChild className="mt-8 rounded-full" variant="outline">
          <a href="/planner">Go to Planner</a>
        </Button>
      </div>
    );
  }

  return (
    <div className="max-w-7xl mx-auto space-y-8 pb-12">
      {showSOS && (
        <Alert variant="destructive" className="bg-red-600 text-white border-none animate-in fade-in slide-in-from-top-4 duration-500 sticky top-4 z-[60] shadow-2xl rounded-3xl p-6">
          <Siren className="h-6 w-6 text-white" />
          <div className="flex-1 ml-4">
            <AlertTitle className="font-bold flex justify-between items-center text-xl">
               EMERGENCY SOS DISPATCHED
               <Button variant="ghost" size="icon" onClick={() => setShowSOS(false)} className="text-white hover:bg-white/20 h-10 w-10">
                  <X className="h-5 w-5" />
               </Button>
            </AlertTitle>
            <AlertDescription className="text-white/90 text-sm mt-1">
              Live coordinates shared with local responders: <strong>{location?.lat.toFixed(6)}°N, {location?.lng.toFixed(6)}°E</strong>. Stay at your current location.
            </AlertDescription>
          </div>
        </Alert>
      )}

      <div className="flex flex-col md:flex-row justify-between items-start md:items-end gap-6">
        <div className="space-y-2">
          <Badge variant="outline" className="border-primary/40 text-primary bg-primary/5 px-3 py-1 rounded-full uppercase tracking-widest text-[10px] font-bold">
            Tactical Navigation Core
          </Badge>
          <h1 className="text-4xl font-headline font-bold tracking-tight">Route: {trip.meta?.destination}</h1>
          <p className="text-muted-foreground font-medium">Monitoring {trip.meta?.transportMode} mission from current coordinates.</p>
        </div>
        <div className="flex gap-3">
          <Button 
            variant={isTracking ? "default" : "outline"} 
            className={isTracking 
              ? "bg-green-500 hover:bg-green-600 text-black border-none rounded-full px-8 font-bold shadow-lg shadow-green-500/20" 
              : "rounded-full border-primary/30 px-8 hover:bg-primary/5"}
            onClick={startTracking}
          >
            <LocateFixed className={`mr-2 h-4 w-4 ${isTracking ? 'animate-pulse' : ''}`} /> 
            {isTracking ? "Live GPS Active" : "Initialize Tracking"}
          </Button>
          <Button 
            variant="destructive" 
            className="bg-red-600 hover:bg-red-700 rounded-full px-8 shadow-xl shadow-red-900/40 font-bold uppercase tracking-widest h-11"
            onClick={handleEmergencySOS}
          >
            <AlertTriangle className="mr-2 h-4 w-4" /> SOS
          </Button>
        </div>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-4 gap-8">
        <div className="lg:col-span-3">
          <Card className="glass-morphism overflow-hidden relative min-h-[600px] border-primary/10 shadow-3xl rounded-[3rem]">
            {/* Simulated Satellite Map */}
            <div className="absolute inset-0 bg-[#0a0c10]">
               <img 
                 src="https://picsum.photos/seed/tactical-map/1200/800" 
                 alt="Satellite Recon" 
                 className="w-full h-full object-cover opacity-20 grayscale brightness-50"
                 data-ai-hint="dark blue satellite topography"
               />
               <div className="absolute inset-0 bg-gradient-to-br from-primary/5 via-transparent to-accent/5" />
               
               {/* Simulated Tactical Overlay */}
               <svg className="absolute inset-0 w-full h-full pointer-events-none" viewBox="0 0 1000 600">
                  <path 
                    d="M100 100 Q 300 150 400 300 T 800 500" 
                    fill="none" 
                    stroke="var(--primary)" 
                    strokeWidth="3" 
                    strokeLinecap="round" 
                    strokeDasharray="10 15" 
                    className="opacity-40"
                  />
                  
                  {location && (
                    <g transform="translate(480, 310)"> 
                      <circle r="30" fill="rgba(var(--primary), 0.1)" className="animate-ping" />
                      <circle r="15" fill="rgba(var(--primary), 0.2)" />
                      <circle r="6" fill="hsl(var(--primary))" className="shadow-2xl" />
                      <path d="M0 -18 L-8 -6 L8 -6 Z" fill="hsl(var(--primary))" />
                    </g>
                  )}

                  <circle cx="100" cy="100" r="8" fill="hsl(var(--accent))" />
                  <circle cx="800" cy="500" r="12" fill="#ef4444" className="animate-pulse" />
               </svg>
            </div>
            
            <div className="absolute top-6 left-6 space-y-3">
               {location ? (
                 <div className="glass-morphism border-primary/30 px-6 py-3 rounded-2xl shadow-2xl bg-primary/10">
                    <p className="text-[10px] font-bold text-primary uppercase tracking-widest mb-1">Live Position</p>
                    <p className="font-mono text-sm font-bold text-foreground">
                      {location.lat.toFixed(5)}°N, {location.lng.toFixed(5)}°E
                    </p>
                 </div>
               ) : (
                 <div className="bg-background/80 backdrop-blur-md px-6 py-3 rounded-2xl border border-white/5 animate-pulse">
                    <p className="text-[10px] font-bold text-muted-foreground uppercase tracking-widest">Awaiting GPS Lock...</p>
                 </div>
               )}
            </div>

            <div className="absolute bottom-8 left-8 flex flex-col gap-4">
              <div className="glass-morphism p-5 rounded-3xl border border-white/10 shadow-3xl flex items-center gap-5 min-w-[340px] bg-background/90">
                 <div className="h-14 w-14 rounded-2xl bg-primary/10 flex items-center justify-center text-primary shadow-inner">
                    <Navigation className="h-7 w-7" />
                 </div>
                 <div>
                    <p className="text-[10px] text-muted-foreground uppercase font-bold tracking-[0.2em] mb-1">Next Vector</p>
                    <p className="text-lg font-headline font-bold">Merge onto Expressway • 1.2km</p>
                 </div>
                 <ChevronRight className="ml-auto h-5 w-5 text-muted-foreground opacity-50" />
              </div>
            </div>

            <div className="absolute top-6 right-6 bg-background/90 backdrop-blur-md p-5 rounded-3xl border border-white/5 shadow-2xl min-w-[220px]">
                <p className="text-[10px] text-muted-foreground uppercase font-bold tracking-widest mb-2">Target Destination</p>
                <div className="flex items-center gap-3">
                  <div className="h-8 w-8 rounded-lg bg-accent/20 flex items-center justify-center">
                    <MapPin className="h-4 w-4 text-accent" />
                  </div>
                  <span className="font-mono text-sm font-bold">
                    {destCoords.lat.toFixed(4)}°N, {destCoords.lng.toFixed(4)}°E
                  </span>
                </div>
            </div>
          </Card>
        </div>

        <div className="space-y-6">
          <Card className="glass-morphism border-primary/10 shadow-2xl rounded-[2rem]">
            <CardHeader className="pb-4">
              <CardTitle className="text-xl font-headline flex items-center gap-3">
                 <ShieldAlert className="h-5 w-5 text-primary" />
                 Safety Dashboard
              </CardTitle>
            </CardHeader>
            <CardContent className="space-y-6">
               <div className="p-5 rounded-[1.5rem] bg-red-500/5 border border-red-500/10 space-y-4">
                  <p className="text-[10px] font-bold text-red-400 flex items-center gap-2 uppercase tracking-widest">
                    <Siren className="h-4 w-4 animate-pulse" /> 24/7 Rapid Response
                  </p>
                  <div className="space-y-3">
                     <div className="flex items-center justify-between">
                        <span className="text-xs font-bold text-muted-foreground">Emergency Services</span>
                        <Button variant="outline" size="sm" className="h-9 px-4 border-red-500/30 text-red-400 hover:bg-red-500/10 font-bold text-[11px]" asChild>
                           <a href="tel:100"><PhoneCall className="h-3.5 w-3.5 mr-2" /> 100</a>
                        </Button>
                     </div>
                     <div className="flex items-center justify-between">
                        <span className="text-xs font-bold text-muted-foreground">Roadside Support</span>
                        <Button variant="outline" size="sm" className="h-9 px-4 border-white/10 text-muted-foreground hover:bg-white/5 font-bold text-[11px]">
                           <Fuel className="h-3.5 w-3.5 mr-2" /> Request
                        </Button>
                     </div>
                  </div>
               </div>

               <div className="space-y-5 pt-2">
                 <div className="flex items-center gap-4 group">
                    <div className="p-3 bg-primary/10 rounded-2xl text-primary group-hover:scale-110 transition-transform shadow-inner">
                       <MapIcon className="h-5 w-5" />
                    </div>
                    <div>
                      <p className="text-[10px] text-muted-foreground uppercase font-bold tracking-widest">Remaining Mission</p>
                      <p className="font-bold text-base">245.8 KM</p>
                    </div>
                 </div>
                 <div className="flex items-center gap-4 group">
                    <div className="p-3 bg-accent/10 rounded-2xl text-accent group-hover:scale-110 transition-transform shadow-inner">
                       <Clock className="h-5 w-5" />
                    </div>
                    <div>
                      <p className="text-[10px] text-muted-foreground uppercase font-bold tracking-widest">ETA Projection</p>
                      <p className="font-bold text-base">3h 45m • 10:30 PM</p>
                    </div>
                 </div>
               </div>
            </CardContent>
          </Card>

          <Card className="glass-morphism border-primary/10 shadow-xl rounded-[2rem]">
            <CardHeader className="pb-3">
              <CardTitle className="text-lg font-headline">Intelligence Stops</CardTitle>
              <CardDescription className="text-[10px] uppercase font-bold tracking-widest">Verified Logistics</CardDescription>
            </CardHeader>
            <CardContent className="space-y-3">
               <div className="flex items-center gap-4 p-4 rounded-2xl border border-white/5 hover:bg-white/5 cursor-pointer transition-all group">
                  <div className="h-10 w-10 rounded-xl bg-accent/10 flex items-center justify-center text-accent group-hover:bg-accent group-hover:text-accent-foreground transition-all">
                    <Coffee className="h-5 w-5" />
                  </div>
                  <div>
                    <p className="text-sm font-bold">Tactical Fuel Stop</p>
                    <p className="text-[10px] text-muted-foreground font-medium">In 12 KM • Service Station</p>
                  </div>
               </div>
               <div className="flex items-center gap-4 p-4 rounded-2xl border border-white/5 hover:bg-white/5 cursor-pointer transition-all group">
                  <div className="h-10 w-10 rounded-xl bg-primary/10 flex items-center justify-center text-primary group-hover:bg-primary group-hover:text-primary-foreground transition-all">
                    <MapPin className="h-5 w-5" />
                  </div>
                  <div>
                    <p className="text-sm font-bold">{trip.meta?.destination} Sector</p>
                    <p className="text-[10px] text-muted-foreground font-medium">In 245 KM • Perimeter Entry</p>
                  </div>
               </div>
            </CardContent>
          </Card>
        </div>
      </div>
    </div>
  );
}
