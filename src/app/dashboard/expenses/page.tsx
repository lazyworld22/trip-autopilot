'use client';

import { useState, useEffect } from 'react';
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Badge } from '@/components/ui/badge';
import { Progress } from '@/components/ui/progress';
import { 
  Plus, 
  Trash2, 
  Users, 
  Wallet, 
  ArrowUpRight, 
  Banknote,
  Info,
  BarChart3,
  BookmarkCheck
} from 'lucide-react';
import { 
  Bar, 
  BarChart, 
  CartesianGrid, 
  XAxis, 
  Cell
} from "recharts";
import {
  ChartConfig,
  ChartContainer,
  ChartTooltip,
  ChartTooltipContent,
} from "@/components/ui/chart";

const chartConfig = {
  amount: {
    label: "Amount (₹)",
    color: "hsl(var(--primary))",
  },
} satisfies ChartConfig;

export default function ExpensesPage() {
  const [trip, setTrip] = useState<any>(null);
  const [expenses, setExpenses] = useState<any[]>([]);

  useEffect(() => {
    const data = localStorage.getItem('currentTrip');
    if (data) {
      const parsedTrip = JSON.parse(data);
      setTrip(parsedTrip);

      if (parsedTrip.itinerary) {
        const generatedExpenses = parsedTrip.itinerary.map((day: any, idx: number) => ({
          id: idx + 1,
          name: `Day ${day.day}`,
          category: 'Daily Exp',
          amount: day.estimatedDayCost || 0,
          paidBy: 'Me',
          date: day.date
        }));
        setExpenses(generatedExpenses);
      }
    }
  }, []);

  const totalSpentDaily = expenses.reduce((sum, e) => sum + e.amount, 0);
  const totalBookingsAllocated = trip?.totalBookingsCost || (trip?.meta?.budget * 0.6) || 0;
  const totalDailyAllocated = trip?.totalDailyExpensesCost || (trip?.meta?.budget * 0.4) || 0;
  
  const budget = trip?.meta?.budget || 0;
  const totalEstimated = totalSpentDaily + totalBookingsAllocated;
  const percentage = budget > 0 ? Math.min((totalEstimated / budget) * 100, 100) : 0;
  const numPeople = trip?.meta?.numberOfPeople || 1;
  const perPerson = numPeople > 0 ? totalEstimated / numPeople : totalEstimated;

  const budgetComparisonData = [
    { name: 'Slot 1: Bookings', amount: totalBookingsAllocated, color: 'hsl(var(--primary))' },
    { name: 'Slot 2: Daily Exp', amount: totalDailyAllocated, color: 'hsl(var(--accent))' },
  ];

  return (
    <div className="max-w-6xl mx-auto space-y-8">
      <div className="flex justify-between items-center">
        <div>
          <h1 className="text-3xl font-headline font-bold">Expenses & Budget</h1>
          <p className="text-muted-foreground">Budget divided into Bookings (Slot 1) and Daily Expenses (Slot 2).</p>
        </div>
        <Button className="bg-primary text-primary-foreground rounded-full">
          <Plus className="mr-2 h-4 w-4" /> Add Expense
        </Button>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-3 gap-8">
        <div className="md:col-span-2 space-y-8">
          <Card className="glass-morphism border-primary/20">
            <CardHeader>
              <CardTitle className="flex items-center gap-2">
                <BarChart3 className="h-5 w-5 text-primary" />
                Budget Slots Breakdown
              </CardTitle>
              <CardDescription>Major Bookings vs Daily Daily Spending</CardDescription>
            </CardHeader>
            <CardContent>
              <ChartContainer config={chartConfig} className="min-h-[200px] w-full">
                <BarChart data={budgetComparisonData}>
                  <CartesianGrid vertical={false} strokeDasharray="3 3" opacity={0.1} />
                  <XAxis
                    dataKey="name"
                    tickLine={false}
                    tickMargin={10}
                    axisLine={false}
                  />
                  <ChartTooltip content={<ChartTooltipContent hideLabel />} />
                  <Bar dataKey="amount" radius={8} barSize={80}>
                    {budgetComparisonData.map((entry, index) => (
                      <Cell key={`cell-${index}`} fill={entry.color} />
                    ))}
                  </Bar>
                </BarChart>
              </ChartContainer>
            </CardContent>
          </Card>

          <Card className="glass-morphism border-primary/20">
            <CardHeader>
              <CardTitle>Budget Slot Utilization</CardTitle>
            </CardHeader>
            <CardContent className="space-y-6">
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 mb-4">
                <div className="p-4 rounded-xl bg-primary/10 border border-primary/20">
                  <div className="flex items-center gap-2 mb-1">
                    <BookmarkCheck className="h-4 w-4 text-primary" />
                    <span className="text-[10px] font-bold uppercase tracking-wider text-muted-foreground">Slot 1: Bookings</span>
                  </div>
                  <p className="text-xl font-bold">₹{totalBookingsAllocated.toLocaleString()}</p>
                </div>
                <div className="p-4 rounded-xl bg-accent/10 border border-accent/20">
                  <div className="flex items-center gap-2 mb-1">
                    <Wallet className="h-4 w-4 text-accent" />
                    <span className="text-[10px] font-bold uppercase tracking-wider text-muted-foreground">Slot 2: Daily Expenses</span>
                  </div>
                  <p className="text-xl font-bold">₹{totalDailyAllocated.toLocaleString()}</p>
                </div>
              </div>

              <div className="flex justify-between items-end">
                <div className="space-y-1">
                  <p className="text-sm text-muted-foreground uppercase tracking-wider font-semibold">Total Planned Utilization</p>
                  <p className="text-4xl font-headline font-bold">₹{totalEstimated.toLocaleString()}</p>
                </div>
                <div className="text-right">
                  <p className="text-sm text-muted-foreground">Hard Budget Limit</p>
                  <p className="text-xl font-bold text-accent">₹{budget.toLocaleString()}</p>
                </div>
              </div>
              <div className="space-y-2">
                <div className="flex justify-between text-xs mb-1">
                  <span>Overall Budget Progress</span>
                  <span className={totalEstimated > budget ? "text-destructive font-bold" : ""}>
                    {percentage.toFixed(0)}%
                  </span>
                </div>
                <Progress value={percentage} className="h-3" />
                {totalEstimated > budget && (
                  <p className="text-xs text-destructive flex items-center gap-1 mt-2">
                    <Info className="h-3 w-3" /> Warning: You are ₹{(totalEstimated - budget).toLocaleString()} over total budget.
                  </p>
                )}
              </div>
            </CardContent>
          </Card>
        </div>

        <div className="space-y-8">
          <Card className="glass-morphism border-accent/20 bg-accent/5">
            <CardHeader>
              <CardTitle className="flex items-center gap-2">
                <Users className="h-5 w-5 text-accent" /> Group Split
              </CardTitle>
            </CardHeader>
            <CardContent className="space-y-6">
              <div className="p-4 rounded-xl bg-background/50 border border-white/10">
                <p className="text-xs text-muted-foreground uppercase mb-1">Per Person Share (Total)</p>
                <p className="text-2xl font-bold">₹{perPerson.toLocaleString(undefined, { maximumFractionDigits: 0 })}</p>
                <p className="text-[10px] text-muted-foreground mt-1">Based on {numPeople} travelers</p>
              </div>

              {numPeople > 1 ? (
                <div className="space-y-4">
                  <p className="text-sm font-semibold">Settlements Required</p>
                  <div className="space-y-3">
                    <div className="flex items-center justify-between text-sm">
                      <div className="flex items-center gap-2">
                        <ArrowUpRight className="h-4 w-4 text-green-400" />
                        <span>Alice owes <strong>Me</strong></span>
                      </div>
                      <span className="font-bold text-accent">₹0</span>
                    </div>
                  </div>
                </div>
              ) : (
                <div className="text-center py-4">
                  <Badge variant="outline" className="border-accent text-accent">Solo Traveler</Badge>
                  <p className="text-xs text-muted-foreground mt-2">No splitting required for solo trips.</p>
                </div>
              )}
            </CardContent>
          </Card>
        </div>
      </div>
    </div>
  );
}
