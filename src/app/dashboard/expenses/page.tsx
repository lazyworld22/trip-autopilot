'use client';

import { useState, useEffect } from 'react';
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Badge } from '@/components/ui/badge';
import { Progress } from '@/components/ui/progress';
import { 
  Plus, 
  Trash2, 
  Users, 
  Wallet, 
  ArrowUpRight, 
  ArrowDownLeft,
  Banknote
} from 'lucide-react';

export default function ExpensesPage() {
  const [trip, setTrip] = useState<any>(null);
  const [expenses, setExpenses] = useState([
    { id: 1, name: 'Flights', category: 'Transport', amount: 85000, paidBy: 'Me' },
    { id: 2, name: 'Hotel Reservation', category: 'Stay', amount: 45000, paidBy: 'Alice' },
    { id: 3, name: 'Dinner at Beach', category: 'Food', amount: 8500, paidBy: 'Bob' },
  ]);

  useEffect(() => {
    const data = localStorage.getItem('currentTrip');
    if (data) {
      setTrip(JSON.parse(data));
    }
  }, []);

  const totalSpent = expenses.reduce((sum, e) => sum + e.amount, 0);
  const budget = trip?.meta?.budget || 250000;
  const percentage = Math.min((totalSpent / budget) * 100, 100);
  const numPeople = trip?.meta?.numberOfPeople || 3;
  const perPerson = totalSpent / numPeople;

  return (
    <div className="max-w-6xl mx-auto space-y-8">
      <div className="flex justify-between items-center">
        <div>
          <h1 className="text-3xl font-headline font-bold">Expenses & Budget</h1>
          <p className="text-muted-foreground">Track and split costs with your travel group.</p>
        </div>
        <Button className="bg-primary text-primary-foreground rounded-full">
          <Plus className="mr-2 h-4 w-4" /> Add Expense
        </Button>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-3 gap-8">
        <div className="md:col-span-2 space-y-8">
          <Card className="glass-morphism border-primary/20">
            <CardHeader>
              <CardTitle>Budget Overview</CardTitle>
            </CardHeader>
            <CardContent className="space-y-6">
              <div className="flex justify-between items-end">
                <div className="space-y-1">
                  <p className="text-sm text-muted-foreground uppercase tracking-wider font-semibold">Total Spent</p>
                  <p className="text-4xl font-headline font-bold">₹{totalSpent.toLocaleString()}</p>
                </div>
                <div className="text-right">
                  <p className="text-sm text-muted-foreground">Remaining Budget</p>
                  <p className="text-xl font-bold text-accent">₹{(budget - totalSpent).toLocaleString()}</p>
                </div>
              </div>
              <div className="space-y-2">
                <div className="flex justify-between text-xs mb-1">
                  <span>Usage</span>
                  <span>{percentage.toFixed(0)}%</span>
                </div>
                <Progress value={percentage} className="h-3" />
              </div>
            </CardContent>
          </Card>

          <Card className="glass-morphism">
            <CardHeader>
              <CardTitle>Expense History</CardTitle>
              <CardDescription>All transactions recorded during the trip.</CardDescription>
            </CardHeader>
            <CardContent>
              <div className="space-y-4">
                {expenses.map((expense) => (
                  <div key={expense.id} className="flex items-center justify-between p-4 rounded-2xl bg-white/5 hover:bg-white/10 transition-colors group">
                    <div className="flex items-center gap-4">
                      <div className="h-10 w-10 rounded-full bg-primary/20 flex items-center justify-center text-primary">
                        {expense.category === 'Stay' ? <Wallet className="h-5 w-5" /> : <Banknote className="h-5 w-5" />}
                      </div>
                      <div>
                        <p className="font-semibold">{expense.name}</p>
                        <p className="text-xs text-muted-foreground">Paid by {expense.paidBy} • {expense.category}</p>
                      </div>
                    </div>
                    <div className="flex items-center gap-4">
                      <p className="font-bold">₹{expense.amount.toLocaleString()}</p>
                      <Button variant="ghost" size="icon" className="h-8 w-8 text-muted-foreground hover:text-destructive opacity-0 group-hover:opacity-100 transition-opacity">
                        <Trash2 className="h-4 w-4" />
                      </Button>
                    </div>
                  </div>
                ))}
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

              <div className="space-y-4">
                <p className="text-sm font-semibold">Settlements Required</p>
                <div className="space-y-3">
                  <div className="flex items-center justify-between text-sm">
                    <div className="flex items-center gap-2">
                      <ArrowUpRight className="h-4 w-4 text-green-400" />
                      <span>Alice owes <strong>Me</strong></span>
                    </div>
                    <span className="font-bold text-accent">₹12,400</span>
                  </div>
                  <div className="flex items-center justify-between text-sm">
                    <div className="flex items-center gap-2">
                      <ArrowDownLeft className="h-4 w-4 text-orange-400" />
                      <span><strong>Me</strong> owe Bob</span>
                    </div>
                    <span className="font-bold text-destructive">₹2,500</span>
                  </div>
                </div>
              </div>

              <Button variant="outline" className="w-full border-accent text-accent hover:bg-accent/10 rounded-xl">
                Settle All Balances
              </Button>
            </CardContent>
          </Card>

          <Card className="glass-morphism">
            <CardHeader>
              <CardTitle>AI Savings Tips</CardTitle>
            </CardHeader>
            <CardContent>
              <div className="space-y-4 text-sm text-muted-foreground">
                <p>• Book lunch at "Local Eats" to save ₹500 per person.</p>
                <p>• Transport via Metro is 5x cheaper than Private Car.</p>
                <p>• Use the "Weekend Pass" for 50% off museum entries.</p>
              </div>
            </CardContent>
          </Card>
        </div>
      </div>
    </div>
  );
}