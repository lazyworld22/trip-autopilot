'use client';

import { useEffect, useState, useMemo } from 'react';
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
  CloudSun, 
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
  
  // Sync trip from Firestore or fallback to localStorage only after mount to prevent hydration errors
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
      
      // Update persistent memory in Firestore if logged in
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
        title: "Trip Re-planned!",
        description: "Your trip memory has been updated with your requested changes.",
      });
      setChangeRequest('');
    } catch (error) {
      console.error(error);
      toast({
        variant: "destructive",
        title: "Re-plan Failed",
        description: "Could not update your trip memory. Please try again.",
      });
    } finally {
      setIsRePlanning(false);
    }
  };

  if (isTripsLoading || !isMemoryLoaded) {
    return (
      <div className="flex items-center justify-center min-h-[60vh]">
        <Loader2 className="h-8 w-8 animate-spin text-primary" />
      </div>
    );
  }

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
    { name: 'Slot 1: Bookings', amount: trip.totalBookingsCost || (trip.meta?.budget * 0.6) || 0, color: 'hsl(var(--primary))' },
    { name: 'Slot 2: Daily Exp', amount: trip.totalDailyExpensesCost || (trip.meta?.budget * 0.4) || 0, color: 'hsl(var(--accent))' },
  ];

  return (
    <div className="space-y-8 max-w-7xl mx-auto">
      <div className="flex flex-col md:flex-row justify-between items-start md:items-center gap-4">
        <div>
          <h1 className="text-3xl font-headline font-bold flex items-center gap-3">
            <span className="bg-primary/10 p-2 rounded-xl text-primary"><Navigation className="h-6 w-6" /></span>
            Trip to {trip.meta?.destination}
          </h1>
          <p className="text-muted-foreground mt-1">Real-time market auditing active for {trip.meta?.destination}.</p>
        </div>
        <div className="flex flex-wrap gap-2">
          <Button 
            onClick={() => setRePlanOpen(true)}
            variant="outline" 
            disabled={isRePlanning}
            className="rounded-full border-primary/30 hover:bg-primary/5 gap-2 h-10 shadow-lg"
          >
            {isRePlanning ? (
              <Loader2 className="h-4 w-4 animate-spin" />
            ) : (
              <RefreshCw className="h-4 w-4" />
            )}
            {isRePlanning ? "Agent Re-planning..." : "Modify Journey"}
          </Button>
          <Badge variant="outline" className="border-green-500/30 bg-green-500/5 text-green-500 px-4 py-1.5 rounded-full font-bold flex items-center gap-2">
            <Zap className="h-4 w-4 animate-pulse" />
            Live Market Audit
          </Badge>
        </div>
      </div>

      {/* Weather & Seasonal Insights */}
      <Card className="glass-morphism border-accent/20 bg-accent/5">
        <CardContent className="p-6">
          <div className="grid grid-cols-1 md:grid-cols-2 gap-8 items-center">
            <div className="flex items-start gap-4">
              <div className="h-12 w-12 rounded-2xl bg-accent/20 flex items-center justify-center text-accent shrink-0">
                <ThermometerSun className="h-6 w-6" />
              </div>
              <div>
                <h3 className="text-sm font-bold uppercase tracking-widest text-accent mb-1">Seasonal Report</h3>
                <p className="text-lg font-medium leading-snug">
                  {trip.seasonalSummary || "Perfect travel window: moderate crowds and stable conditions."}
                </p>
              </div>
            </div>
            <div className="flex items-start gap-4">
              <div className="h-12 w-12 rounded-2xl bg-primary/20 flex items-center justify-center text-primary shrink-0">
                <Umbrella className="h-6 w-6" />
              </div>
              <div>
                <h3 className="text-sm font-bold uppercase tracking-widest text-primary mb-1">Weather Outlook</h3>
                <p className="text-lg font-medium leading-snug">
                  {trip.weatherOutlook || "Expect clear mornings with mild evening humidity."}
                </p>
              </div>
            </div>
          </div>
        </CardContent>
      </Card>

      {/* Budget Slot Overview */}
      <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
        <Card className="glass-morphism border-primary/20 bg-primary/5">
          <CardContent className="p-6 flex items-center justify-between">
            <div className="flex items-center gap-4">
              <div className="h-12 w-12 rounded-2xl bg-primary/20 flex items-center justify-center text-primary">
                <BookmarkCheck className="h-6 w-6" />
              </div>
              <div>
                <p className="text-xs font-bold uppercase tracking-wider text-muted-foreground">Slot 1: Major Bookings</p>
                <p className="text-2xl font-headline font-bold">₹{(trip.totalBookingsCost || (trip.meta?.budget * 0.6)).toLocaleString()}</p>
              </div>
            </div>
            <div className="text-right">
              <Badge className="bg-primary text-primary-foreground border-none">Upfront</Badge>
              <p className="text-[10px] text-muted-foreground mt-1">Transport & Hotels</p>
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
                  <div className="absolute top-1/2 left-0 w-full h-0.5 border-t-2 border-dashed border-primary/20 -translate-y-1/2 z-0" />
                  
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
                  <p className="text-[10px] text-muted-foreground uppercase font-bold mb-1">Status</p>
                  <p className="font-bold text-sm flex items-center gap-1 text-green-500 animate-pulse"><Zap className="h-3 w-3" /> Audited</p>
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
              <CardDescription>AI-curated summary based on current market availability.</CardDescription>
            </CardHeader>
            <CardContent className="space-y-4">
              <p className="text-muted-foreground leading-relaxed italic border-l-4 border-primary/30 pl-4">
                "{trip.overallTravelPlan || "An optimized plan focusing on your interests and current weather."}"
              </p>
              {trip.marketAuditNotes && (
                <div className="p-4 rounded-xl bg-green-500/5 border border-green-500/10 flex items-start gap-3">
                   <Zap className="h-5 w-5 text-green-500 shrink-0" />
                   <p className="text-xs text-green-500 font-medium">Market Audit: {trip.marketAuditNotes}</p>
                </div>
              )}
            </CardContent>
          </Card>

          <Card className="glass-morphism border-primary/10">
            <CardHeader>
              <CardTitle className="flex items-center gap-2">
                <BarChart3 className="h-5 w-5 text-primary" />
                Budget Slot Utilization
              </CardTitle>
              <CardDescription>Slot 1 (Bookings) vs Slot 2 (Daily Expenses)</CardDescription>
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
                <div 
                  key={i} 
                  onClick={() => setSelectedPlace(place)}
                  className="flex items-center gap-4 group cursor-pointer hover:bg-white/5 p-2 rounded-xl transition-colors"
                >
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
              <CardDescription>Secure audited rates for your journey.</CardDescription>
            </CardHeader>
            <CardContent className="relative z-10">
              <Button asChild className="w-full bg-primary text-primary-foreground hover:bg-primary/90 rounded-xl shadow-lg shadow-primary/20">
                <Link href="/dashboard/bookings">Launch Agent</Link>
              </Button>
            </CardContent>
          </Card>
        </div>
      </div>

      {/* Location Info Dialog */}
      <Dialog open={!!selectedPlace} onOpenChange={(open) => !open && setSelectedPlace(null)}>
        <DialogContent className="glass-morphism border-primary/20 sm:max-w-[500px] p-0 overflow-hidden">
          <div className="relative h-48 w-full">
            <img 
              src={`https://picsum.photos/seed/${selectedPlace}/800/400`} 
              alt={selectedPlace || 'Location'} 
              className="absolute inset-0 w-full h-full object-cover"
              data-ai-hint="scenic location info"
            />
            <div className="absolute inset-0 bg-gradient-to-t from-background to-transparent" />
            <div className="absolute bottom-4 left-6">
              <Badge className="bg-primary text-primary-foreground border-none mb-2">Verified Spot</Badge>
              <h2 className="text-3xl font-headline font-bold text-white shadow-sm">{selectedPlace}</h2>
            </div>
          </div>
          
          <div className="p-6 space-y-6">
            <div className="flex gap-4 items-start">
              <div className="flex-1 space-y-4">
                <div className="flex items-center gap-2 text-sm text-muted-foreground">
                  <Star className="h-4 w-4 text-yellow-500 fill-yellow-500" />
                  <span className="font-bold text-foreground">4.8</span>
                  <span>(12k+ reviews)</span>
                  <span className="mx-2">•</span>
                  <Clock className="h-4 w-4" />
                  <span>Open: 9 AM - 7 PM</span>
                </div>
                
                <p className="text-sm leading-relaxed text-muted-foreground">
                  {selectedPlace} is one of the most highly recommended destinations in {trip.meta?.destination}. Known for its cultural significance and breathtaking views, it's a must-visit for anyone interested in {trip.meta?.interests?.[0] || 'local culture'}.
                </p>

                <div className="grid grid-cols-2 gap-3">
                  <div className="p-3 rounded-xl bg-primary/5 border border-primary/10 space-y-1">
                    <p className="text-[10px] uppercase font-bold text-muted-foreground">Safety Index</p>
                    <div className="flex items-center gap-2 text-primary">
                       <ShieldCheck className="h-4 w-4" />
                       <span className="text-sm font-bold">Excellent</span>
                    </div>
                  </div>
                  <div className="p-3 rounded-xl bg-accent/5 border border-accent/10 space-y-1">
                    <p className="text-[10px] uppercase font-bold text-muted-foreground">Peak Time</p>
                    <div className="flex items-center gap-2 text-accent">
                       <Clock className="h-4 w-4" />
                       <span className="text-sm font-bold">4 PM - 6 PM</span>
                    </div>
                  </div>
                </div>

                <div className="p-4 rounded-xl bg-secondary/50 border border-border flex items-start gap-3">
                  <Info className="h-5 w-5 text-primary shrink-0 mt-0.5" />
                  <div>
                    <p className="text-xs font-bold uppercase tracking-wider mb-1">Local Pro Tip</p>
                    <p className="text-xs text-muted-foreground">Visit early on weekdays to avoid the crowds. Most local vendors here accept digital payments via UPI.</p>
                  </div>
                </div>
              </div>
            </div>

            <div className="flex gap-3">
              <Button className="flex-1 rounded-xl h-11" variant="default" asChild>
                <Link href="/dashboard/map">
                  <Navigation className="h-4 w-4 mr-2" /> Get Directions
                </Link>
              </Button>
              <Button size="icon" variant="outline" className="rounded-xl h-11 w-11" onClick={() => setSelectedPlace(null)}>
                <ArrowRight className="h-4 w-4 rotate-180" />
              </Button>
            </div>
          </div>
        </DialogContent>
      </Dialog>

      {/* Re-planning Dialog */}
      <Dialog open={rePlanOpen} onOpenChange={setRePlanOpen}>
        <DialogContent className="glass-morphism border-primary/20 sm:max-w-[500px]">
          <DialogHeader>
            <DialogTitle className="flex items-center gap-2 text-2xl font-headline font-bold">
              <RefreshCw className="h-6 w-6 text-primary" /> Modify Journey Plan
            </DialogTitle>
            <DialogDescription className="text-muted-foreground">
              Describe the sudden change or addition you'd like to make. Our AI agent will audit the costs and re-allocate your budget pools.
            </DialogDescription>
          </DialogHeader>
          <div className="py-4">
            <Textarea
              placeholder="e.g. Add a visit to the local museum on Day 2, or make Day 3 focused on relaxation."
              value={changeRequest}
              onChange={(e) => setChangeRequest(e.target.value)}
              className="min-h-[120px] bg-background/50 border-primary/10 rounded-xl"
            />
          </div>
          <DialogFooter>
            <Button variant="ghost" onClick={() => setRePlanOpen(false)} className="rounded-xl">Cancel</Button>
            <Button 
              onClick={handleRePlan} 
              disabled={!changeRequest.trim()}
              className="bg-primary text-primary-foreground hover:bg-primary/90 rounded-xl px-6 shadow-lg shadow-primary/20"
            >
              Update Journey
            </Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>
    </div>
  );
}
