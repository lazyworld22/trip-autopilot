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
  ArrowDownLeft,
  Banknote,
  Info,
  BarChart3
} from 'lucide-react';
import { 
  Bar, 
  BarChart, 
  CartesianGrid, 
  XAxis, 
  YAxis, 
  ResponsiveContainer 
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

  const totalSpent = expenses.reduce((sum, e) => sum + e.amount, 0);
  const budget = trip?.meta?.budget || 0;
  const percentage = budget > 0 ? Math.min((totalSpent / budget) * 100, 100) : 0;
  const numPeople = trip?.meta?.numberOfPeople || 1;
  const perPerson = numPeople > 0 ? totalSpent / numPeople : totalSpent;

  const chartData = expenses.map(e => ({
    name: e.name,
    amount: e.amount,
  }));

  return (
    <div className="max-w-6xl mx-auto space-y-8">
      <div className="flex justify-between items-center">
        <div>
          <h1 className="text-3xl font-headline font-bold">Expenses & Budget</h1>
          <p className="text-muted-foreground">Track and split costs for your trip to {trip?.meta?.destination}.</p>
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
                Spending Trend
              </CardTitle>
              <CardDescription>Daily estimated costs from your itinerary</CardDescription>
            </CardHeader>
            <CardContent>
              <ChartContainer config={chartConfig} className="min-h-[200px] w-full">
                <BarChart data={chartData}>
                  <CartesianGrid vertical={false} strokeDasharray="3 3" opacity={0.1} />
                  <XAxis
                    dataKey="name"
                    tickLine={false}
                    tickMargin={10}
                    axisLine={false}
                    tickFormatter={(value) => value}
                  />
                  <ChartTooltip content={<ChartTooltipContent hideLabel />} />
                  <Bar 
                    dataKey="amount" 
                    fill="var(--color-amount)" 
                    radius={8} 
                    barSize={32}
                  />
                </BarChart>
              </ChartContainer>
            </CardContent>
          </Card>

          <Card className="glass-morphism border-primary/20">
            <CardHeader>
              <CardTitle>Budget Overview</CardTitle>
            </CardHeader>
            <CardContent className="space-y-6">
              <div className="flex justify-between items-end">
                <div className="space-y-1">
                  <p className="text-sm text-muted-foreground uppercase tracking-wider font-semibold">Total Planned Spent</p>
                  <p className="text-4xl font-headline font-bold">₹{totalSpent.toLocaleString()}</p>
                </div>
                <div className="text-right">
                  <p className="text-sm text-muted-foreground">Budget Limit</p>
                  <p className="text-xl font-bold text-accent">₹{budget.toLocaleString()}</p>
                </div>
              </div>
              <div className="space-y-2">
                <div className="flex justify-between text-xs mb-1">
                  <span>Budget Utilization</span>
                  <span className={totalSpent > budget ? "text-destructive font-bold" : ""}>
                    {percentage.toFixed(0)}%
                  </span>
                </div>
                <Progress value={percentage} className="h-3" />
                {totalSpent > budget && (
                  <p className="text-xs text-destructive flex items-center gap-1 mt-2">
                    <Info className="h-3 w-3" /> Warning: You are ₹{(totalSpent - budget).toLocaleString()} over budget.
                  </p>
                )}
              </div>
            </CardContent>
          </Card>

          <Card className="glass-morphism">
            <CardHeader>
              <CardTitle>Expense Breakdown</CardTitle>
              <CardDescription>Based on your AI-generated itinerary.</CardDescription>
            </CardHeader>
            <CardContent>
              <div className="space-y-4">
                {expenses.length > 0 ? (
                  expenses.map((expense) => (
                    <div key={expense.id} className="flex items-center justify-between p-4 rounded-2xl bg-white/5 hover:bg-white/10 transition-colors group">
                      <div className="flex items-center gap-4">
                        <div className="h-10 w-10 rounded-full bg-primary/20 flex items-center justify-center text-primary">
                          <Banknote className="h-5 w-5" />
                        </div>
                        <div>
                          <p className="font-semibold">{expense.name} Activities & Food</p>
                          <p className="text-xs text-muted-foreground">Paid by {expense.paidBy} • {expense.date}</p>
                        </div>
                      </div>
                      <div className="flex items-center gap-4">
                        <p className="font-bold">₹{expense.amount.toLocaleString()}</p>
                        <Button variant="ghost" size="icon" className="h-8 w-8 text-muted-foreground hover:text-destructive opacity-0 group-hover:opacity-100 transition-opacity">
                          <Trash2 className="h-4 w-4" />
                        </Button>
                      </div>
                    </div>
                  ))
                ) : (
                  <p className="text-center text-muted-foreground py-8">No expenses tracked yet.</p>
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
                <p className="text-xs text-muted-foreground uppercase mb-1">Per Person Share</p>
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
                    <p className="text-[10px] text-muted-foreground italic">Currently, all expenses are marked as paid by you.</p>
                  </div>
                  <Button variant="outline" className="w-full border-accent text-accent hover:bg-accent/10 rounded-xl">
                    Settle All Balances
                  </Button>
                </div>
              ) : (
                <div className="text-center py-4">
                  <Badge variant="outline" className="border-accent text-accent">Solo Traveler</Badge>
                  <p className="text-xs text-muted-foreground mt-2">No splitting required for solo trips.</p>
                </div>
              )}
            </CardContent>
          </Card>

          <Card className="glass-morphism">
            <CardHeader>
              <CardTitle>AI Savings Tips</CardTitle>
            </CardHeader>
            <CardContent>
              <div className="space-y-4 text-sm text-muted-foreground">
                <p>• Avoid peak hour travel to save on local transport.</p>
                <p>• Look for combo-passes for top sightseeing spots.</p>
                <p>• Opt for local eateries instead of tourist-focused cafes.</p>
              </div>
            </CardContent>
          </Card>
        </div>
      </div>
    </div>
  );
}
