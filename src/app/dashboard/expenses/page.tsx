'use client';

import { useState, useEffect, useMemo } from 'react';
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Badge } from '@/components/ui/badge';
import { Progress } from '@/components/ui/progress';
import { 
  Plus, 
  Users, 
  Wallet, 
  ArrowUpRight, 
  Banknote,
  Info,
  BarChart3,
  BookmarkCheck,
  TrendingUp,
  Receipt,
  Loader2
} from 'lucide-react';
import { 
  Bar, 
  BarChart, 
  CartesianGrid, 
  XAxis, 
  Cell,
  ResponsiveContainer,
  YAxis,
  Tooltip as RechartsTooltip
} from "recharts";
import {
  ChartConfig,
  ChartContainer,
  ChartTooltip,
  ChartTooltipContent,
} from "@/components/ui/chart";
import { useUser, useFirestore, useCollection, useMemoFirebase } from '@/firebase';
import { collection, query, orderBy, limit } from 'firebase/firestore';

const chartConfig = {
  amount: {
    label: "Amount (₹)",
    color: "hsl(var(--primary))",
  },
} satisfies ChartConfig;

export default function ExpensesPage() {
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

  const stats = useMemo(() => {
    if (!trip) return null;

    const budget = trip.meta?.budget || 0;
    const slot1Allocated = trip.totalBookingsCost || (budget * 0.6);
    const slot2Allocated = trip.totalDailyExpensesCost || (budget * 0.4);
    const numPeople = trip.meta?.numberOfPeople || 1;
    
    // Sum of daily costs from the itinerary
    const totalDailyFromPlan = trip.itinerary?.reduce((sum: number, day: any) => sum + (day.estimatedDayCost || 0), 0) || 0;
    const totalEstimated = slot1Allocated + totalDailyFromPlan;
    
    const perPerson = totalEstimated / numPeople;
    const sharePerPartner = perPerson;

    return {
      budget,
      slot1Allocated,
      slot2Allocated,
      totalDailyFromPlan,
      totalEstimated,
      numPeople,
      perPerson,
      sharePerPartner,
      percentage: budget > 0 ? Math.min((totalEstimated / budget) * 100, 100) : 0
    };
  }, [trip]);

  const budgetComparisonData = useMemo(() => {
    if (!stats) return [];
    return [
      { name: 'Slot 1: Bookings', amount: stats.slot1Allocated, color: 'hsl(var(--primary))' },
      { name: 'Slot 2: Daily Plan', amount: stats.totalDailyFromPlan, color: 'hsl(var(--accent))' },
    ];
  }, [stats]);

  if (isTripsLoading || !isMemoryLoaded) {
    return (
      <div className="flex items-center justify-center min-h-[50vh]">
        <Loader2 className="h-10 w-10 animate-spin text-primary" />
      </div>
    );
  }

  if (!trip || !stats) return (
    <div className="flex flex-col items-center justify-center min-h-[50vh] text-center p-12 glass-morphism rounded-[3rem] border-primary/20">
      <Receipt className="h-16 w-16 text-muted-foreground/30 mb-6" />
      <h2 className="text-2xl font-headline font-bold">No Financial Data Found</h2>
      <p className="text-muted-foreground mt-2 max-w-sm">Initialize a travel plan to activate real-time budget auditing and expense splitting.</p>
    </div>
  );

  return (
    <div className="max-w-7xl mx-auto space-y-10 pb-20">
      <div className="flex flex-col md:flex-row justify-between items-start md:items-center gap-6">
        <div className="space-y-1">
          <Badge variant="outline" className="border-primary/40 text-primary bg-primary/5 px-3 py-1 rounded-full uppercase tracking-widest text-[10px] font-bold">
            Financial Audit Node
          </Badge>
          <h1 className="text-4xl font-headline font-bold tracking-tight">Expenses & Splitting</h1>
          <p className="text-muted-foreground font-medium">Monitoring Slot 1 and Slot 2 allocations for {trip.meta?.destination}.</p>
        </div>
        <Button className="bg-primary text-primary-foreground rounded-full px-8 h-12 shadow-xl shadow-primary/20 font-bold">
          <Plus className="mr-2 h-5 w-5" /> Log Manual Expense
        </Button>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
        <div className="lg:col-span-2 space-y-8">
          {/* Main Chart Card */}
          <Card className="glass-morphism border-primary/10 shadow-2xl rounded-[2.5rem] overflow-hidden">
            <CardHeader className="p-8">
              <div className="flex justify-between items-start">
                <div>
                  <CardTitle className="text-2xl font-headline flex items-center gap-3">
                    <BarChart3 className="h-6 w-6 text-primary" />
                    Budget Slot Intelligence
                  </CardTitle>
                  <CardDescription>Visual audit of booking commitments vs daily operational costs.</CardDescription>
                </div>
                <div className="text-right p-4 rounded-2xl bg-primary/5 border border-primary/10">
                   <p className="text-[10px] font-bold text-muted-foreground uppercase tracking-widest mb-1">Total Audited</p>
                   <p className="text-2xl font-headline font-bold text-primary">₹{stats.totalEstimated.toLocaleString()}</p>
                </div>
              </div>
            </CardHeader>
            <CardContent className="px-8 pb-8">
              <div className="h-[300px] w-full mt-4">
                <ResponsiveContainer width="100%" height="100%">
                  <BarChart data={budgetComparisonData}>
                    <CartesianGrid vertical={false} strokeDasharray="3 3" opacity={0.05} />
                    <XAxis
                      dataKey="name"
                      tickLine={false}
                      tickMargin={12}
                      axisLine={false}
                      className="font-bold text-[10px] uppercase tracking-widest fill-muted-foreground"
                    />
                    <YAxis hide />
                    <RechartsTooltip 
                      cursor={{fill: 'rgba(255,255,255,0.03)'}}
                      content={({ active, payload }) => {
                        if (active && payload && payload.length) {
                          return (
                            <div className="glass-morphism p-3 border-primary/20 rounded-xl shadow-2xl">
                              <p className="text-[10px] font-bold uppercase tracking-widest text-muted-foreground mb-1">{payload[0].name}</p>
                              <p className="text-lg font-bold text-primary">₹{Number(payload[0].value).toLocaleString()}</p>
                            </div>
                          );
                        }
                        return null;
                      }}
                    />
                    <Bar dataKey="amount" radius={[10, 10, 0, 0]} barSize={100}>
                      {budgetComparisonData.map((entry, index) => (
                        <Cell key={`cell-${index}`} fill={entry.color} />
                      ))}
                    </Bar>
                  </BarChart>
                </ResponsiveContainer>
              </div>
            </CardContent>
          </Card>

          {/* Detailed Breakdown */}
          <Card className="glass-morphism border-primary/10 shadow-xl rounded-[2.5rem]">
            <CardHeader>
              <CardTitle className="text-xl font-headline">Audit Integrity Dashboard</CardTitle>
            </CardHeader>
            <CardContent className="space-y-8">
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-6">
                <div className="p-6 rounded-[2rem] bg-primary/5 border border-primary/10 group hover:bg-primary/10 transition-colors">
                  <div className="flex items-center gap-3 mb-3">
                    <div className="h-10 w-10 rounded-xl bg-primary/20 flex items-center justify-center text-primary group-hover:scale-110 transition-transform">
                      <BookmarkCheck className="h-5 w-5" />
                    </div>
                    <span className="text-[10px] font-bold uppercase tracking-widest text-muted-foreground">Slot 1: Bookings</span>
                  </div>
                  <p className="text-3xl font-headline font-bold">₹{stats.slot1Allocated.toLocaleString()}</p>
                  <p className="text-[10px] text-muted-foreground font-bold mt-2 uppercase tracking-tighter">Verified Market Projection</p>
                </div>
                <div className="p-6 rounded-[2rem] bg-accent/5 border border-accent/10 group hover:bg-accent/10 transition-colors">
                  <div className="flex items-center gap-3 mb-3">
                    <div className="h-10 w-10 rounded-xl bg-accent/20 flex items-center justify-center text-accent group-hover:scale-110 transition-transform">
                      <TrendingUp className="h-5 w-5" />
                    </div>
                    <span className="text-[10px] font-bold uppercase tracking-widest text-muted-foreground">Slot 2: Operational</span>
                  </div>
                  <p className="text-3xl font-headline font-bold text-accent">₹{stats.totalDailyFromPlan.toLocaleString()}</p>
                  <p className="text-[10px] text-muted-foreground font-bold mt-2 uppercase tracking-tighter">Live Activity Cumulative</p>
                </div>
              </div>

              <div className="space-y-4 pt-4">
                <div className="flex justify-between items-end">
                  <div className="space-y-1">
                    <p className="text-sm text-muted-foreground uppercase tracking-[0.2em] font-bold">Current Mission Spend</p>
                    <p className="text-5xl font-headline font-bold text-primary">₹{stats.totalEstimated.toLocaleString()}</p>
                  </div>
                  <div className="text-right space-y-1">
                    <p className="text-xs text-muted-foreground font-bold uppercase tracking-widest">Hard Budget Cap</p>
                    <p className="text-2xl font-headline font-bold text-accent">₹{stats.budget.toLocaleString()}</p>
                  </div>
                </div>
                <div className="space-y-3">
                  <div className="flex justify-between text-[10px] font-bold uppercase tracking-widest mb-1">
                    <span>Protocol Utilization</span>
                    <span className={stats.totalEstimated > stats.budget ? "text-red-500 animate-pulse" : "text-primary"}>
                      {stats.percentage.toFixed(1)}%
                    </span>
                  </div>
                  <Progress value={stats.percentage} className="h-4 bg-white/5" />
                  {stats.totalEstimated > stats.budget && (
                    <div className="p-4 rounded-2xl bg-red-500/10 border border-red-500/20 flex items-center gap-3 text-red-500">
                      <Info className="h-5 w-5 shrink-0" />
                      <p className="text-xs font-bold leading-relaxed">
                        Budget Breach Detected: Mission projection exceeds hard cap by ₹{(stats.totalEstimated - stats.budget).toLocaleString()}. Auditing adjustments recommended.
                      </p>
                    </div>
                  )}
                </div>
              </div>
            </CardContent>
          </Card>
        </div>

        <div className="space-y-8">
          {/* Split Logic Card */}
          <Card className="glass-morphism border-accent/20 bg-accent/5 shadow-2xl rounded-[2.5rem] relative overflow-hidden group">
            <div className="absolute -top-10 -right-10 opacity-5 group-hover:opacity-10 transition-opacity rotate-12">
               <Users className="h-40 w-40" />
            </div>
            <CardHeader className="p-8">
              <CardTitle className="text-2xl font-headline flex items-center gap-3">
                <Users className="h-6 w-6 text-accent" />
                Personnel Split
              </CardTitle>
              <CardDescription className="text-xs font-medium">Equitable resource distribution among {stats.numPeople} unit(s).</CardDescription>
            </CardHeader>
            <CardContent className="px-8 pb-8 space-y-8 relative z-10">
              <div className="p-6 rounded-[2rem] bg-background/40 border border-white/5 backdrop-blur-md shadow-inner text-center">
                <p className="text-[10px] text-muted-foreground uppercase font-bold tracking-[0.3em] mb-3">Individual Payload Share</p>
                <p className="text-4xl font-headline font-bold text-accent">₹{stats.perPerson.toLocaleString(undefined, { maximumFractionDigits: 0 })}</p>
                <div className="mt-4 inline-flex items-center gap-2 px-3 py-1 rounded-full bg-accent/20 text-[10px] font-bold text-accent uppercase tracking-tighter">
                   <Users className="h-3 w-3" /> {stats.numPeople} Active Personnel
                </div>
              </div>

              {stats.numPeople > 1 ? (
                <div className="space-y-6">
                  <h4 className="text-xs font-bold uppercase tracking-[0.2em] text-muted-foreground flex items-center gap-2">
                     <TrendingUp className="h-4 w-4" /> Settlement Vectors
                  </h4>
                  <div className="space-y-4">
                    <div className="flex items-center justify-between p-4 rounded-2xl bg-white/[0.03] border border-white/5 group/settle hover:bg-white/[0.06] transition-all">
                      <div className="flex items-center gap-4">
                        <div className="h-10 w-10 rounded-full bg-green-500/20 flex items-center justify-center text-green-400 group-hover/settle:scale-110 transition-transform">
                          <ArrowUpRight className="h-5 w-5" />
                        </div>
                        <div>
                           <p className="text-sm font-bold">Unit B <span className="text-muted-foreground text-[10px] ml-1">owes</span> Me</p>
                           <p className="text-[10px] text-muted-foreground uppercase font-bold">Pending Clearance</p>
                        </div>
                      </div>
                      <span className="font-headline font-bold text-accent text-lg">₹{stats.perPerson.toLocaleString(undefined, { maximumFractionDigits: 0 })}</span>
                    </div>
                  </div>
                  <Button variant="outline" className="w-full rounded-2xl border-accent/30 text-accent font-bold h-11 hover:bg-accent/10">
                     Initialize UPI Settlement Request
                  </Button>
                </div>
              ) : (
                <div className="text-center py-10 space-y-4">
                   <div className="h-16 w-16 mx-auto rounded-3xl bg-accent/10 flex items-center justify-center text-accent shadow-inner">
                      <Banknote className="h-8 w-8" />
                   </div>
                  <Badge variant="outline" className="border-accent/30 text-accent font-bold uppercase px-4 py-1.5 rounded-full text-[10px]">Solo Deployment</Badge>
                  <p className="text-xs text-muted-foreground leading-relaxed px-4">No split vectors required for single-unit missions. All financial resources are consolidated.</p>
                </div>
              )}
            </CardContent>
          </Card>

          {/* Savings Tip */}
          <Card className="glass-morphism border-primary/20 bg-primary/5 rounded-[2.5rem] shadow-xl">
             <CardContent className="p-8 space-y-4">
                <div className="flex items-center gap-3">
                   <div className="h-10 w-10 rounded-2xl bg-primary/20 flex items-center justify-center text-primary">
                      <TrendingUp className="h-5 w-5" />
                   </div>
                   <h4 className="text-sm font-bold uppercase tracking-widest text-primary">Optimizer Intel</h4>
                </div>
                <p className="text-xs text-muted-foreground leading-relaxed italic">
                  "By prioritizing UPI payments and avoiding high-fee credit gateways at {trip.meta?.destination}, your personnel can potentially reduce Slot 2 overhead by 3.5% across the mission timeline."
                </p>
             </CardContent>
          </Card>
        </div>
      </div>
    </div>
  );
}
