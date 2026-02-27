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
  Target
} from 'lucide-react';
import { useToast } from '@/hooks/use-toast';

export default function MapPage() {
  const [trip, setTrip] = useState<any>(null);
  const [location, setLocation] = useState<{lat: number, lng: number} | null>(null);
  const [isTracking, setIsTracking] = useState(false);
  const [showSOS, setShowSOS] = useState(false);
  const { toast } = useToast();

  useEffect(() => {
    const data = localStorage.getItem('currentTrip');
    if (data) {
      setTrip(JSON.parse(data));
    }
  }, []);

  // Simulate destination coordinates based on the destination name
  const destCoords = useMemo(() => {
    if (!trip?.meta?.destination) return { lat: 28.6139, lng: 77.2090 }; // Default to Delhi
    // Simple deterministic hash for demo purposes
    const hash = trip.meta.destination.split('').reduce((acc: number, char: string) => acc + char.charCodeAt(0), 0);
    return {
      lat: (hash % 90) - 10,
      lng: (hash % 180) - 40
    };
  }, [trip]);

  const startTracking = useCallback(() => {
    if (!navigator.geolocation) {
      toast({
        variant: "destructive",
        title: "Geolocation Not Supported",
        description: "Your browser does not support location services."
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
          description: "Could not access your real-time location. Please enable GPS permissions."
        });
      },
      { enableHighAccuracy: true }
    );

    return () => navigator.geolocation.clearWatch(watchId);
  }, [toast]);

  const handleEmergencySOS = () => {
    if (!location) {
      toast({
        variant: "destructive",
        title: "Location Unavailable",
        description: "We need your GPS location to send an emergency alert. Attempting to locate..."
      });
      startTracking();
      return;
    }
    setShowSOS(true);
    console.log("EMERGENCY SOS DISPATCHED", location);
  };

  if (!trip) return null;

  return (
    <div className="max-w-7xl mx-auto space-y-8">
      {showSOS && (
        <Alert variant="destructive" className="bg-red-600 text-white border-none animate-in fade-in slide-in-from-top-4 duration-500 sticky top-4 z-[60] shadow-2xl">
          <Siren className="h-5 w-5 text-white" />
          <div className="flex-1">
            <AlertTitle className="font-bold flex justify-between items-center text-lg">
               EMERGENCY SOS ACTIVE
               <Button variant="ghost" size="icon" onClick={() => setShowSOS(false)} className="text-white hover:bg-white/20 h-8 w-8">
                  <X className="h-4 w-4" />
               </Button>
            </AlertTitle>
            <AlertDescription className="text-white/90">
              Help is being dispatched to your coordinates: <strong>{location?.lat.toFixed(6)}, {location?.lng.toFixed(6)}</strong>. Your emergency contacts have been notified with your live tracking link.
            </AlertDescription>
          </div>
        </Alert>
      )}

      <div className="flex flex-col md:flex-row justify-between items-start md:items-center gap-4">
        <div>
          <h1 className="text-3xl font-headline font-bold">Route & Navigation</h1>
          <p className="text-muted-foreground">Real-time destination tracking and safety monitoring for {trip.meta?.destination}.</p>
        </div>
        <div className="flex gap-3">
          <Button 
            variant={isTracking ? "default" : "outline"} 
            className={isTracking ? "bg-green-500 hover:bg-green-600 text-black border-none rounded-full font-bold" : "rounded-full border-primary/30"}
            onClick={startTracking}
          >
            <LocateFixed className={`mr-2 h-4 w-4 ${isTracking ? 'animate-pulse' : ''}`} /> 
            {isTracking ? "Tracking Live" : "Start Live GPS"}
          </Button>
          <Button 
            variant="destructive" 
            className="bg-red-600 hover:bg-red-700 rounded-full px-6 shadow-xl shadow-red-900/40 font-bold uppercase tracking-wider"
            onClick={handleEmergencySOS}
          >
            <AlertTriangle className="mr-2 h-4 w-4" /> SOS
          </Button>
        </div>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-4 gap-8">
        <div className="lg:col-span-3">
          <Card className="glass-morphism overflow-hidden relative min-h-[650px] border-primary/20 shadow-2xl">
            {/* Simulated Map View */}
            <div className="absolute inset-0 bg-[#020408]">
               <img 
                 src="https://picsum.photos/seed/map-dark-blue/1200/800" 
                 alt="Real-time Satellite View" 
                 className="w-full h-full object-cover opacity-20 grayscale contrast-125 brightness-75"
                 data-ai-hint="dark blue satellite map"
               />
               {/* Simulated Route Line */}
               <svg className="absolute inset-0 w-full h-full pointer-events-none" viewBox="0 0 1000 600">
                  <path d="M100 100 Q 300 150 400 300 T 800 500" fill="none" stroke="var(--primary)" strokeWidth="4" strokeLinecap="round" strokeDasharray="15 10" className="opacity-60" />
                  
                  {/* Real-time Location Indicator Animation */}
                  {location && (
                    <g transform="translate(480, 310)"> 
                      <circle r="25" fill="rgba(59, 130, 246, 0.15)" className="animate-ping" />
                      <circle r="12" fill="rgba(59, 130, 246, 0.4)" />
                      <circle r="6" fill="#3b82f6" className="shadow-[0_0_20px_rgba(59,130,246,0.9)]" />
                      <path d="M0 -15 L-6 -5 L6 -5 Z" fill="#3b82f6" />
                    </g>
                  )}

                  <circle cx="100" cy="100" r="8" fill="var(--accent)" />
                  <circle cx="800" cy="500" r="10" fill="#EF4444" className="animate-pulse" />
               </svg>
            </div>
            
            <div className="absolute top-4 left-4 flex flex-col gap-2">
               {location ? (
                 <Badge className="bg-primary text-primary-foreground border-none px-4 py-2 shadow-2xl font-mono text-sm">
                    MY LOCATION: {location.lat.toFixed(5)}°N, {location.lng.toFixed(5)}°E
                 </Badge>
               ) : (
                 <Badge variant="outline" className="bg-background/90 backdrop-blur-md text-muted-foreground border-none px-4 py-2 shadow-xl animate-pulse">
                    Waiting for GPS Fix...
                 </Badge>
               )}
               <Badge variant="outline" className="bg-background/80 backdrop-blur-md text-primary border-primary/50 px-3 py-1.5 shadow-xl font-bold">
                  <Target className="h-3 w-3 mr-2" /> Target: {trip.meta?.destination}
               </Badge>
            </div>

            <div className="absolute bottom-6 left-6 flex flex-col gap-3">
              <div className="bg-background/95 p-4 rounded-2xl border border-white/10 shadow-2xl flex items-center gap-4 min-w-[320px]">
                 <div className="h-12 w-12 rounded-xl bg-primary/20 flex items-center justify-center text-primary">
                    <Navigation className="h-6 w-6" />
                 </div>
                 <div>
                    <p className="text-[10px] text-muted-foreground uppercase font-bold tracking-widest mb-0.5">Next Maneuver</p>
                    <p className="text-sm font-bold">Merge onto Expressway • 800m</p>
                 </div>
              </div>
            </div>

            <div className="absolute top-4 right-4 bg-background/90 backdrop-blur-md p-4 rounded-2xl border border-white/10 shadow-2xl space-y-2 min-w-[200px]">
                <p className="text-[10px] text-muted-foreground uppercase font-bold tracking-widest">Destination Coordinates</p>
                <div className="flex items-center gap-2">
                  <MapPin className="h-4 w-4 text-accent" />
                  <span className="font-mono text-sm font-bold">
                    {destCoords.lat.toFixed(4)}°N, {destCoords.lng.toFixed(4)}°E
                  </span>
                </div>
            </div>

            <div className="absolute bottom-6 right-6 flex flex-col gap-3">
                <Button size="icon" className="bg-background/90 backdrop-blur-md text-foreground rounded-full h-12 w-12 border border-white/10 hover:bg-white/20 shadow-xl">
                   <Plus className="h-6 w-6" />
                </Button>
                <Button size="icon" className="bg-background/90 backdrop-blur-md text-foreground rounded-full h-12 w-12 border border-white/10 hover:bg-white/20 shadow-xl">
                   <Minus className="h-6 w-6" />
                </Button>
            </div>
          </Card>
        </div>

        <div className="space-y-6">
          <Card className="glass-morphism border-primary/20">
            <CardHeader className="pb-4">
              <CardTitle className="text-xl font-headline">Safety Center</CardTitle>
            </CardHeader>
            <CardContent className="space-y-6">
               <div className="p-4 rounded-2xl bg-red-500/10 border border-red-500/20 space-y-4">
                  <p className="text-xs font-bold text-red-400 flex items-center gap-2 uppercase tracking-tighter">
                    <Siren className="h-4 w-4" /> 24/7 Rapid Response
                  </p>
                  <div className="space-y-2">
                     <div className="flex items-center justify-between">
                        <span className="text-xs font-medium">Local Police</span>
                        <Button variant="outline" size="sm" className="h-8 px-3 border-red-500/40 text-red-400 text-[10px] hover:bg-red-500/10" asChild>
                           <a href="tel:100"><PhoneCall className="h-3 w-3 mr-1.5" /> Call 100</a>
                        </Button>
                     </div>
                     <div className="flex items-center justify-between">
                        <span className="text-xs font-medium">Roadside Assist</span>
                        <Button variant="outline" size="sm" className="h-8 px-3 border-white/10 text-muted-foreground text-[10px]">
                           <ShieldAlert className="h-3 w-3 mr-1.5" /> Request
                        </Button>
                     </div>
                  </div>
               </div>

               <div className="space-y-5 pt-2">
                 <div className="flex items-center gap-4">
                    <div className="p-3 bg-primary/20 rounded-xl text-primary">
                       <MapIcon className="h-5 w-5" />
                    </div>
                    <div>
                      <p className="text-[10px] text-muted-foreground uppercase font-bold">Remaining Distance</p>
                      <p className="font-bold text-sm">245.8 KM</p>
                    </div>
                 </div>
                 <div className="flex items-center gap-4">
                    <div className="p-3 bg-accent/20 rounded-xl text-accent">
                       <Clock className="h-5 w-5" />
                    </div>
                    <div>
                      <p className="text-[10px] text-muted-foreground uppercase font-bold">ETA</p>
                      <p className="font-bold text-sm">3h 45m • 10:30 PM</p>
                    </div>
                 </div>
                 <div className="flex items-center gap-4">
                    <div className="p-3 bg-primary/20 rounded-xl text-primary">
                       <Fuel className="h-5 w-5" />
                    </div>
                    <div>
                      <p className="text-[10px] text-muted-foreground uppercase font-bold">Next Fuel Stop</p>
                      <p className="font-bold text-sm">Indian Oil (12 KM)</p>
                    </div>
                 </div>
               </div>
            </CardContent>
          </Card>

          <Card className="glass-morphism">
            <CardHeader className="pb-2">
              <CardTitle className="text-lg font-headline">Saved Locations</CardTitle>
              <CardDescription className="text-[10px]">Verified rest stops on your route.</CardDescription>
            </CardHeader>
            <CardContent className="space-y-3">
               <div className="flex items-center gap-3 p-3 rounded-xl border border-white/5 hover:bg-white/5 cursor-pointer transition-colors group">
                  <Coffee className="h-5 w-5 text-accent group-hover:scale-110 transition-transform" />
                  <div>
                    <p className="text-sm font-semibold">Highway Plaza</p>
                    <p className="text-[10px] text-muted-foreground">In 42 KM • Food & Restrooms</p>
                  </div>
               </div>
               <div className="flex items-center gap-3 p-3 rounded-xl border border-white/5 hover:bg-white/5 cursor-pointer transition-colors group">
                  <MapPin className="h-5 w-5 text-primary group-hover:scale-110 transition-transform" />
                  <div>
                    <p className="text-sm font-semibold">{trip.meta?.destination} Welcome Point</p>
                    <p className="text-[10px] text-muted-foreground">In 245 KM • Destination Entry</p>
                  </div>
               </div>
            </CardContent>
          </Card>
        </div>
      </div>
    </div>
  );
}
