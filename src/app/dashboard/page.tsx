'use client';

import { useEffect, useState } from 'react';
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Badge } from '@/components/ui/badge';
import { Textarea } from '@/components/ui/textarea';
import { 
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
  DialogDescription,
  DialogFooter,
} from '@/components/ui/dialog';
import { 
  Calendar, 
  MapPin, 
  Users, 
  Banknote, 
  ArrowRight,
  Plane,
  Train,
  Car,
  Bike,
  Compass,
  Navigation,
  Sparkles,
  BarChart3,
  BookmarkCheck,
  Wallet,
  Zap,
  Info,
  ShieldCheck,
  Clock,
  Star,
  ThermometerSun,
  Umbrella,
  RefreshCw,
  Loader2
} from 'lucide-react';
import Link from 'next/link';
import { Bar, BarChart, CartesianGrid, XAxis, Cell } from "recharts";
import {
  ChartConfig,
  ChartContainer,
  ChartTooltip,
  ChartTooltipContent,
} from "@/components/ui/chart";
import { rePlanItinerary } from '@/ai/flows/itinerary-generator';
import { useToast } from '@/hooks/use-toast';
import { useUser, useFirestore, useCollection, useMemoFirebase } from '@/firebase';
import { collection, query, orderBy, limit, doc, updateDoc, serverTimestamp } from 'firebase/firestore';
import { errorEmitter } from '@/firebase/error-emitter';
import { FirestorePermissionError } from '@/firebase/errors';

const chartConfig = {
  amount: {
    label: "Cost (₹)",
    color: "hsl(var(--primary))",
  },
} satisfies ChartConfig;

export default function DashboardPage() {
  const { user } = useUser();
  const db = useFirestore();
  const { toast } = useToast();

  const [isRePlanning, setIsRePlanning] = useState(false);
  const [rePlanOpen, setRePlanOpen] = useState(false);
  const [changeRequest, setChangeRequest] = useState('');
  const [selectedPlace, setSelectedPlace] = useState<string | null>(null);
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

  const handleRePlan = async () => {
    if (!changeRequest.trim() || !trip) return;
    
    setIsRePlanning(true);
    setRePlanOpen(false);

    try {
      const result = await rePlanItinerary({
        currentTrip: trip,
        changeRequest: changeRequest,
        language: trip.meta?.language || 'en'
      });

      const updatedTrip = { ...result, meta: trip.meta };
      
      if (user && db && trip.id) {
        const tripRef = doc(db, 'users', user.uid, 'trips', trip.id);
        updateDoc(tripRef, {
          ...updatedTrip,
          updatedAt: new Date().toISOString(),
          timestamp: serverTimestamp(),
        }).catch((error) => {
          errorEmitter.emit('permission-error', new FirestorePermissionError({
            path: tripRef.path,
            operation: 'update',
            requestResourceData: updatedTrip
          }));
        });
      }

      localStorage.setItem('currentTrip', JSON.stringify(updatedTrip));
      setTrip(updatedTrip);
      
      toast({
        title: "Journey Updated!",
        description: "Your trip memory has been re-audited and saved.",
      });
      setChangeRequest('');
    } catch (error) {
      console.error(error);
      toast({
        variant: "destructive",
        title: "Update Failed",
        description: "Could not re-audit your journey. Please try again.",
      });
    } finally {
      setIsRePlanning(false);
    }
  };

  if (isTripsLoading || !isMemoryLoaded) {
    return (
      <div className="flex items-center justify-center min-h-[60vh]">
        <Loader2 className="h-10 w-10 animate-spin text-primary" />
      </div>
    );
  }

  if (!trip) {
    return (
      <div className="flex flex-col items-center justify-center min-h-[60vh] space-y-6">
        <Card className="max-w-md w-full glass-morphism border-primary/20">
          <CardHeader className="text-center">
            <div className="mx-auto bg-primary/10 w-20 h-20 rounded-3xl flex items-center justify-center mb-6 shadow-xl">
              <Compass className="h-10 w-10 text-primary animate-pulse" />
            </div>
            <CardTitle className="text-2xl font-headline">Ready for Takeoff?</CardTitle>
            <CardDescription className="text-base">No active journey found in memory. Start planning your next mission with our AI auditor.</CardDescription>
          </CardHeader>
          <CardContent className="flex justify-center pb-8">
            <Button asChild size="lg" className="rounded-full px-10 h-12 shadow-xl shadow-primary/20">
              <Link href="/planner">Initialize Planner</Link>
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
    { name: 'Slot 1: Bookings', amount: trip.totalBookingsCost || (trip.meta?.budget * 0.6) || 0, color: 'hsl(var(--primary))' },
    { name: 'Slot 2: Daily Expenses', amount: trip.totalDailyExpensesCost || (trip.meta?.budget * 0.4) || 0, color: 'hsl(var(--accent))' },
  ];

  return (
    <div className="space-y-10 max-w-7xl mx-auto pb-12">
      {/* Header Section */}
      <div className="flex flex-col md:flex-row justify-between items-start md:items-center gap-6">
        <div className="space-y-1">
          <div className="flex items-center gap-2 mb-2">
            <Badge variant="outline" className="border-accent/40 text-accent bg-accent/5 px-3 py-0.5 rounded-full uppercase tracking-tighter text-[10px] font-bold">
              <Sparkles className="h-3 w-3 mr-1" /> Agent-Managed Journey
            </Badge>
          </div>
          <h1 className="text-4xl font-headline font-bold tracking-tight flex items-center gap-4">
            <span className="bg-primary/10 p-3 rounded-2xl text-primary shadow-inner"><Navigation className="h-7 w-7" /></span>
            {trip.meta?.destination}
          </h1>
          <p className="text-muted-foreground font-medium">Real-time market auditing active for your {trip.meta?.numberOfDays}-day mission.</p>
        </div>
        <div className="flex flex-wrap gap-3">
          <Button 
            onClick={() => setRePlanOpen(true)}
            variant="outline" 
            disabled={isRePlanning}
            className="rounded-full border-primary/30 hover:bg-primary/5 gap-2 h-11 px-6 shadow-lg bg-background/50 backdrop-blur-sm"
          >
            {isRePlanning ? (
              <Loader2 className="h-4 w-4 animate-spin" />
            ) : (
              <RefreshCw className="h-4 w-4 text-primary" />
            )}
            {isRePlanning ? "Auditing Changes..." : "Modify Mission"}
          </Button>
          <div className="bg-green-500/10 border border-green-500/20 px-5 py-2 rounded-full flex items-center gap-3">
            <div className="h-2 w-2 rounded-full bg-green-500 animate-pulse shadow-[0_0_8px_rgba(34,197,94,0.8)]" />
            <span className="text-xs font-bold text-green-500 uppercase tracking-widest">Live Audit Active</span>
          </div>
        </div>
      </div>

      {/* Weather & Seasonal Insights */}
      <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
        <Card className="glass-morphism overflow-hidden group">
          <CardContent className="p-0">
             <div className="flex items-stretch h-full">
                <div className="w-2 bg-accent" />
                <div className="p-6 flex-1 flex items-start gap-5">
                   <div className="h-14 w-14 rounded-2xl bg-accent/10 flex items-center justify-center text-accent shrink-0 shadow-inner group-hover:scale-110 transition-transform">
                    <ThermometerSun className="h-7 w-7" />
                  </div>
                  <div>
                    <h3 className="text-xs font-bold uppercase tracking-widest text-accent/80 mb-2">Seasonal Intelligence</h3>
                    <p className="text-lg font-medium leading-relaxed">
                      {trip.seasonalSummary || "Peak travel window detected: Optimal conditions for your chosen destination."}
                    </p>
                  </div>
                </div>
             </div>
          </CardContent>
        </Card>
        <Card className="glass-morphism overflow-hidden group">
          <CardContent className="p-0">
             <div className="flex items-stretch h-full">
                <div className="w-2 bg-primary" />
                <div className="p-6 flex-1 flex items-start gap-5">
                   <div className="h-14 w-14 rounded-2xl bg-primary/10 flex items-center justify-center text-primary shrink-0 shadow-inner group-hover:scale-110 transition-transform">
                    <Umbrella className="h-7 w-7" />
                  </div>
                  <div>
                    <h3 className="text-xs font-bold uppercase tracking-widest text-primary/80 mb-2">Atmospheric Outlook</h3>
                    <p className="text-lg font-medium leading-relaxed">
                      {trip.weatherOutlook || "Stable weather patterns identified. Forecast favors all planned outdoor missions."}
                    </p>
                  </div>
                </div>
             </div>
          </CardContent>
        </Card>
      </div>

      {/* Main Stats Row */}
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
        <div className="lg:col-span-2 space-y-8">
          {/* Main Visual Card */}
          <Card className="glass-morphism overflow-hidden border-none shadow-2xl relative">
            <CardContent className="p-0">
              <div className="grid grid-cols-1 md:grid-cols-5">
                <div className="p-8 md:col-span-3 space-y-8">
                  <div>
                    <h3 className="text-xs font-bold uppercase tracking-widest text-muted-foreground mb-6">Route Intelligence Overview</h3>
                    <div className="flex items-center justify-between relative px-6">
                      <div className="absolute top-1/2 left-0 w-full h-[1px] bg-gradient-to-r from-transparent via-primary/30 to-transparent -translate-y-1/2 z-0" />
                      
                      <div className="relative z-10 flex flex-col items-center gap-3">
                        <div className="h-14 w-14 rounded-2xl bg-background border border-border flex items-center justify-center shadow-xl">
                          <MapPin className="h-6 w-6 text-primary" />
                        </div>
                        <span className="text-[10px] font-bold uppercase tracking-wider">Origin</span>
                      </div>

                      <div className="relative z-10 flex flex-col items-center gap-3">
                        <div className="h-12 w-12 rounded-full bg-accent/10 border border-accent/20 flex items-center justify-center animate-bounce duration-[2000ms]">
                          {getTransportIcon(trip.meta?.transportMode)}
                        </div>
                        <Badge variant="outline" className="text-[9px] border-accent/30 text-accent uppercase tracking-tighter bg-accent/5">
                           {trip.meta?.transportMode || 'Flight'}
                        </Badge>
                      </div>

                      <div className="relative z-10 flex flex-col items-center gap-3">
                        <div className="h-14 w-14 rounded-2xl bg-primary flex items-center justify-center shadow-xl shadow-primary/30 border border-primary-foreground/20">
                          <Compass className="h-6 w-6 text-primary-foreground" />
                        </div>
                        <span className="text-[10px] font-bold uppercase tracking-wider text-primary">Destination</span>
                      </div>
                    </div>
                  </div>

                  <div className="grid grid-cols-2 sm:grid-cols-4 gap-4">
                    <div className="p-4 rounded-2xl bg-primary/5 border border-primary/10 shadow-sm card-hover">
                      <p className="text-[10px] text-muted-foreground uppercase font-bold mb-1 tracking-widest">Duration</p>
                      <p className="font-bold text-sm flex items-center gap-2"><Calendar className="h-3.5 w-3.5 text-primary" /> {trip.meta?.numberOfDays} Days</p>
                    </div>
                    <div className="p-4 rounded-2xl bg-primary/5 border border-primary/10 shadow-sm card-hover">
                      <p className="text-[10px] text-muted-foreground uppercase font-bold mb-1 tracking-widest">Cap. Budget</p>
                      <p className="font-bold text-sm flex items-center gap-2"><Banknote className="h-3.5 w-3.5 text-primary" /> ₹{trip.meta?.budget?.toLocaleString()}</p>
                    </div>
                    <div className="p-4 rounded-2xl bg-primary/5 border border-primary/10 shadow-sm card-hover">
                      <p className="text-[10px] text-muted-foreground uppercase font-bold mb-1 tracking-widest">Personnel</p>
                      <p className="font-bold text-sm flex items-center gap-2"><Users className="h-3.5 w-3.5 text-primary" /> {trip.meta?.numberOfPeople || 1} Unit</p>
                    </div>
                    <div className="p-4 rounded-2xl bg-primary/5 border border-primary/10 shadow-sm card-hover">
                      <p className="text-[10px] text-muted-foreground uppercase font-bold mb-1 tracking-widest">Protocol</p>
                      <p className="font-bold text-sm flex items-center gap-2 text-green-500"><Zap className="h-3.5 w-3.5" /> Audited</p>
                    </div>
                  </div>
                </div>
                <div className="relative md:col-span-2 min-h-[300px]">
                  <img 
                    src={`https://picsum.photos/seed/${trip.meta?.destination}/800/600`} 
                    alt={trip.meta?.destination} 
                    className="absolute inset-0 w-full h-full object-cover grayscale-[0.2] contrast-125"
                    data-ai-hint="destination overview"
                  />
                  <div className="absolute inset-0 bg-gradient-to-t md:bg-gradient-to-l from-background via-background/40 to-transparent" />
                  <div className="absolute bottom-6 right-6 text-right">
                     <p className="text-4xl font-headline font-bold text-white drop-shadow-lg">{trip.meta?.destination}</p>
                     <p className="text-xs font-bold text-white/80 uppercase tracking-[0.3em]">Verified Location</p>
                  </div>
                </div>
              </div>
            </CardContent>
          </Card>

          {/* Budget Slot Visualization */}
          <Card className="glass-morphism border-primary/10">
            <CardHeader className="flex flex-row items-center justify-between">
              <div>
                <CardTitle className="flex items-center gap-3 font-headline">
                  <BarChart3 className="h-6 w-6 text-primary" />
                  Financial Allocation Logic
                </CardTitle>
                <CardDescription>Slot 1 (Mandatory Bookings) vs Slot 2 (Operational Expenses)</CardDescription>
              </div>
              <div className="text-right">
                 <p className="text-[10px] font-bold text-muted-foreground uppercase mb-1">Total Audited Spend</p>
                 <p className="text-2xl font-headline font-bold text-primary">₹{trip.meta?.budget?.toLocaleString()}</p>
              </div>
            </CardHeader>
            <CardContent>
              <ChartContainer config={chartConfig} className="h-[300px] w-full">
                <BarChart data={budgetSplitData}>
                  <CartesianGrid vertical={false} strokeDasharray="3 3" opacity={0.05} />
                  <XAxis
                    dataKey="name"
                    tickLine={false}
                    tickMargin={12}
                    axisLine={false}
                    className="font-bold text-[10px] uppercase tracking-widest"
                  />
                  <ChartTooltip content={<ChartTooltipContent hideLabel />} />
                  <Bar dataKey="amount" radius={[8, 8, 0, 0]} barSize={80}>
                    {budgetSplitData.map((entry, index) => (
                      <Cell key={`cell-${index}`} fill={entry.color} />
                    ))}
                  </Bar>
                </BarChart>
              </ChartContainer>
              
              <div className="grid grid-cols-2 gap-4 mt-8">
                <div className="p-5 rounded-3xl bg-primary/5 border border-primary/10 flex items-center justify-between group cursor-default">
                  <div className="flex items-center gap-4">
                    <div className="h-12 w-12 rounded-2xl bg-primary/20 flex items-center justify-center text-primary group-hover:scale-110 transition-transform">
                      <BookmarkCheck className="h-6 w-6" />
                    </div>
                    <div>
                      <p className="text-[10px] font-bold text-muted-foreground uppercase">Slot 1 Allocation</p>
                      <p className="text-xl font-bold">₹{(trip.totalBookingsCost || (trip.meta?.budget * 0.6)).toLocaleString()}</p>
                    </div>
                  </div>
                  <Badge variant="outline" className="border-primary/20 text-primary text-[9px] uppercase font-bold">Priority</Badge>
                </div>
                <div className="p-5 rounded-3xl bg-accent/5 border border-accent/10 flex items-center justify-between group cursor-default">
                  <div className="flex items-center gap-4">
                    <div className="h-12 w-12 rounded-2xl bg-accent/20 flex items-center justify-center text-accent group-hover:scale-110 transition-transform">
                      <Wallet className="h-6 w-6" />
                    </div>
                    <div>
                      <p className="text-[10px] font-bold text-muted-foreground uppercase">Slot 2 Allocation</p>
                      <p className="text-xl font-bold">₹{(trip.totalDailyExpensesCost || (trip.meta?.budget * 0.4)).toLocaleString()}</p>
                    </div>
                  </div>
                  <Badge variant="outline" className="border-accent/20 text-accent text-[9px] uppercase font-bold">Flexible</Badge>
                </div>
              </div>
            </CardContent>
          </Card>
        </div>

        {/* Sidebar Sections */}
        <div className="space-y-8">
           <Card className="glass-morphism border-primary/10 shadow-xl">
            <CardHeader className="pb-4">
              <CardTitle className="text-xl font-headline flex items-center gap-3">
                <Sparkles className="h-5 w-5 text-primary" />
                Plan Intelligence
              </CardTitle>
            </CardHeader>
            <CardContent className="space-y-6">
              <div className="relative p-6 rounded-3xl bg-primary/5 border border-primary/10 italic text-muted-foreground leading-relaxed">
                <div className="absolute top-2 left-2 opacity-20"><Sparkles className="h-4 w-4" /></div>
                "{trip.overallTravelPlan || "Optimized plan parameters detected. Your mission is ready for execution."}"
              </div>
              {trip.marketAuditNotes && (
                <div className="p-4 rounded-2xl bg-green-500/5 border border-green-500/10 flex items-start gap-4">
                   <Zap className="h-5 w-5 text-green-500 shrink-0 animate-pulse" />
                   <div className="space-y-1">
                      <p className="text-[10px] font-bold text-green-500 uppercase tracking-widest">Market Integrity Audit</p>
                      <p className="text-xs text-green-500/90 leading-snug">{trip.marketAuditNotes}</p>
                   </div>
                </div>
              )}
            </CardContent>
          </Card>

          <Card className="glass-morphism border-primary/10 shadow-xl">
            <CardHeader className="pb-4">
              <CardTitle className="text-xl font-headline flex items-center gap-3">
                <MapPin className="h-5 w-5 text-accent" />
                Verified POIs
              </CardTitle>
            </CardHeader>
            <CardContent className="space-y-4">
              {(trip.recommendedPlaces || []).slice(0, 4).map((place: string, i: number) => (
                <div 
                  key={i} 
                  onClick={() => setSelectedPlace(place)}
                  className="flex items-center gap-4 group cursor-pointer hover:bg-white/5 p-3 rounded-2xl transition-all border border-transparent hover:border-accent/20"
                >
                  <img 
                    src={`https://picsum.photos/seed/poi-${i}-${place}/200/200`} 
                    className="h-16 w-16 rounded-xl object-cover group-hover:scale-110 transition-transform shadow-lg" 
                    data-ai-hint="tourist destination"
                  />
                  <div className="flex-1">
                    <p className="font-bold text-sm line-clamp-1 group-hover:text-accent transition-colors">{place}</p>
                    <div className="flex items-center gap-2 mt-1">
                       <Star className="h-3 w-3 text-yellow-500 fill-yellow-500" />
                       <span className="text-[10px] text-muted-foreground uppercase font-bold">4.8 • Top Pick</span>
                    </div>
                  </div>
                  <ArrowRight className="h-4 w-4 text-accent opacity-0 group-hover:opacity-100 group-hover:translate-x-1 transition-all" />
                </div>
              ))}
            </CardContent>
          </Card>

          <Card className="glass-morphism border-primary/30 bg-primary/5 relative overflow-hidden group shadow-2xl">
            <div className="absolute -top-6 -right-6 opacity-5 group-hover:opacity-10 transition-opacity rotate-12">
               <Plane className="h-32 w-32" />
            </div>
            <CardHeader>
              <CardTitle className="text-2xl font-headline text-primary">Booking Agent</CardTitle>
              <CardDescription className="text-sm">Initiate automated booking sequences for audited rates.</CardDescription>
            </CardHeader>
            <CardContent className="relative z-10">
              <Button asChild size="lg" className="w-full bg-primary text-primary-foreground hover:bg-primary/90 rounded-2xl shadow-xl shadow-primary/20 h-12">
                <Link href="/dashboard/bookings">Launch Sequence</Link>
              </Button>
            </CardContent>
          </Card>
        </div>
      </div>

      {/* Re-planning Dialog */}
      <Dialog open={rePlanOpen} onOpenChange={setRePlanOpen}>
        <DialogContent className="glass-morphism border-primary/20 sm:max-w-[550px] p-8">
          <DialogHeader className="mb-6">
            <DialogTitle className="flex items-center gap-3 text-3xl font-headline font-bold">
              <RefreshCw className="h-8 w-8 text-primary animate-spin-slow" /> Re-Audit Mission
            </DialogTitle>
            <DialogDescription className="text-base pt-2">
              Describe the dynamic change required. Our agent will perform a fresh market audit and re-allocate your budget slots in real-time.
            </DialogDescription>
          </DialogHeader>
          <div className="py-2">
            <Textarea
              placeholder="e.g. Include a local heritage walk on Day 2, or optimize Day 4 for nature photography."
              value={changeRequest}
              onChange={(e) => setChangeRequest(e.target.value)}
              className="min-h-[160px] bg-background/50 border-primary/10 rounded-2xl p-4 text-lg focus:ring-accent"
            />
          </div>
          <DialogFooter className="mt-8 gap-4">
            <Button variant="ghost" onClick={() => setRePlanOpen(false)} className="rounded-full h-11 px-8">Discard</Button>
            <Button 
              onClick={handleRePlan} 
              disabled={!changeRequest.trim()}
              className="bg-primary text-primary-foreground hover:bg-primary/90 rounded-full h-11 px-10 shadow-xl shadow-primary/20"
            >
              Confirm Update
            </Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>

      {/* Location Info Dialog */}
      <Dialog open={!!selectedPlace} onOpenChange={(open) => !open && setSelectedPlace(null)}>
        <DialogContent className="glass-morphism border-primary/20 sm:max-w-[550px] p-0 overflow-hidden rounded-[2rem] border-none shadow-3xl">
          <div className="relative h-60 w-full">
            <img 
              src={`https://picsum.photos/seed/poi-detail-${selectedPlace}/1000/600`} 
              alt={selectedPlace || 'Location'} 
              className="absolute inset-0 w-full h-full object-cover"
              data-ai-hint="verified destination"
            />
            <div className="absolute inset-0 bg-gradient-to-t from-background via-background/20 to-transparent" />
            <div className="absolute bottom-6 left-8">
              <Badge className="bg-accent text-accent-foreground border-none mb-3 px-3 py-1 font-bold uppercase tracking-widest text-[10px]">Audited Spot</Badge>
              <h2 className="text-4xl font-headline font-bold text-white drop-shadow-2xl">{selectedPlace}</h2>
            </div>
          </div>
          
          <div className="p-8 space-y-8">
            <div className="grid grid-cols-1 gap-6">
              <div className="flex items-center gap-6 text-sm">
                <div className="flex items-center gap-2">
                  <Star className="h-5 w-5 text-yellow-500 fill-yellow-500" />
                  <span className="font-bold text-xl">4.8</span>
                  <span className="text-muted-foreground">(24k+ Global Audits)</span>
                </div>
                <div className="h-4 w-[1px] bg-border" />
                <div className="flex items-center gap-2 text-muted-foreground">
                  <Clock className="h-4 w-4" />
                  <span className="font-medium">Open 08:00 - 20:00</span>
                </div>
              </div>
              
              <p className="text-lg leading-relaxed text-muted-foreground font-medium italic">
                {selectedPlace} is a verified high-interest point in {trip.meta?.destination}. Known for its strategic cultural importance and unmatched panoramic outlooks, our agents recommend a minimum 3-hour engagement.
              </p>

              <div className="grid grid-cols-2 gap-4">
                <div className="p-5 rounded-3xl bg-primary/5 border border-primary/10 space-y-2">
                  <p className="text-[10px] uppercase font-bold text-muted-foreground tracking-widest">Security Status</p>
                  <div className="flex items-center gap-2 text-primary">
                       <ShieldCheck className="h-5 w-5" />
                       <span className="text-base font-bold">High Integrity</span>
                  </div>
                </div>
                <div className="p-5 rounded-3xl bg-accent/5 border border-accent/10 space-y-2">
                  <p className="text-[10px] uppercase font-bold text-muted-foreground tracking-widest">Optimal Window</p>
                  <div className="flex items-center gap-2 text-accent">
                       <Clock className="h-5 w-5" />
                       <span className="text-base font-bold">16:00 - 18:30</span>
                  </div>
                </div>
              </div>

              <div className="p-5 rounded-3xl bg-secondary/50 border border-border flex items-start gap-4">
                <Info className="h-6 w-6 text-primary shrink-0 mt-1" />
                <div>
                  <p className="text-xs font-bold uppercase tracking-widest mb-2 text-primary">Mission Intel</p>
                  <p className="text-sm text-muted-foreground leading-relaxed">Early arrival is advised for optimal lighting. Mobile payments via verified UPI protocols are standard throughout the perimeter.</p>
                </div>
              </div>
            </div>

            <div className="flex gap-4 pt-4">
              <Button className="flex-1 rounded-full h-14 text-lg font-bold shadow-xl shadow-primary/20" variant="default" asChild>
                <Link href="/dashboard/map">
                  <Navigation className="h-5 w-5 mr-3" /> Navigation Core
                </Link>
              </Button>
              <Button size="icon" variant="outline" className="rounded-full h-14 w-14 border-primary/30" onClick={() => setSelectedPlace(null)}>
                <ArrowRight className="h-6 w-6 rotate-180" />
              </Button>
            </div>
          </div>
        </DialogContent>
      </Dialog>
    </div>
  );
}