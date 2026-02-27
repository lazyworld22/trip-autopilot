'use client';

import { useState, useEffect, useMemo } from 'react';
import { Card, CardContent } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Badge } from '@/components/ui/badge';
import { Progress } from '@/components/ui/progress';
import { Checkbox } from '@/components/ui/checkbox';
import { Label } from '@/components/ui/label';
import { 
  Loader2, 
  CheckCircle2, 
  Plane, 
  Train,
  Car,
  Bike,
  Hotel, 
  Zap,
  XCircle,
  AlertCircle
} from 'lucide-react';

type BookingStatus = 'idle' | 'booking' | 'confirmed' | 'skipped';

export default function BookingsPage() {
  const [trip, setTrip] = useState<any>(null);
  const [transportStatus, setTransportStatus] = useState<BookingStatus>('idle');
  const [hotelStatus, setHotelStatus] = useState<BookingStatus>('idle');
  const [carStatus, setCarStatus] = useState<BookingStatus>('idle');
  const [isBookingAll, setIsBookingAll] = useState(false);
  const [progress, setProgress] = useState(0);
  
  const [selectedSegments, setSelectedSegments] = useState<Set<string>>(new Set(['transport', 'hotel', 'car']));

  useEffect(() => {
    const data = localStorage.getItem('currentTrip');
    if (data) {
      setTrip(JSON.parse(data));
    }
  }, []);

  // Slot 1 Budget (Bookings) - Ensure estimates are valid for transport mode
  const prices = useMemo(() => {
    if (!trip) return { transport: 0, hotel: 0, car: 0 };
    
    // Slot 1 is Major Bookings. It usually takes ~60-70% of total budget if flying.
    const slot1Budget = trip.totalBookingsCost || (trip.meta?.budget * 0.6) || 30000;
    const mode = trip.meta?.transportMode?.toLowerCase() || 'flight';
    
    // Valid Market Proportions for Slot 1
    let transportProp = 0.4; // 40% of Slot 1 for transport
    let hotelProp = 0.5;     // 50% of Slot 1 for hotel
    let carProp = 0.1;       // 10% of Slot 1 for local car

    if (mode === 'train') { transportProp = 0.2; hotelProp = 0.7; }
    if (mode === 'car' || mode === 'bike') { transportProp = 0.15; hotelProp = 0.75; }

    return {
      transport: Math.round(slot1Budget * transportProp),
      hotel: Math.round(slot1Budget * hotelProp),
      car: Math.round(slot1Budget * carProp)
    };
  }, [trip]);

  const totalBookingCost = useMemo(() => {
    let sum = 0;
    if (selectedSegments.has('transport')) sum += prices.transport;
    if (selectedSegments.has('hotel')) sum += prices.hotel;
    if (selectedSegments.has('car')) sum += prices.car;
    return sum;
  }, [selectedSegments, prices]);

  const slot1BudgetLimit = trip?.totalBookingsCost || (trip?.meta?.budget * 0.6) || 0;
  const isOverSlotBudget = totalBookingCost > slot1BudgetLimit;

  const toggleSegment = (id: string) => {
    const next = new Set(selectedSegments);
    if (next.has(id)) {
      next.delete(id);
    } else {
      next.add(id);
    }
    setSelectedSegments(next);
  };

  const handleAutoBook = async () => {
    setIsBookingAll(true);
    setProgress(0);

    const segments = [
      { id: 'transport', status: transportStatus, setStatus: setTransportStatus },
      { id: 'hotel', status: hotelStatus, setStatus: setHotelStatus },
      { id: 'car', status: carStatus, setStatus: setCarStatus },
    ];

    const targetSegments = segments.filter(s => selectedSegments.has(s.id) && s.status !== 'confirmed');
    
    if (targetSegments.length === 0) {
      setIsBookingAll(false);
      setProgress(100);
      return;
    }

    const step = 100 / targetSegments.length;
    let currentProgress = 0;

    for (const segment of targetSegments) {
      segment.setStatus('booking');
      await new Promise(r => setTimeout(r, 1200 + Math.random() * 800));
      segment.setStatus('confirmed');
      currentProgress += step;
      setProgress(Math.min(Math.round(currentProgress), 100));
    }

    setIsBookingAll(false);
  };

  const getTransportUI = () => {
    const mode = trip?.meta?.transportMode?.toLowerCase() || 'flight';
    switch (mode) {
      case 'train': return { icon: <Train className="h-6 w-6" />, label: 'Train Reservation', desc: 'Express Sleeper Class' };
      case 'car': return { icon: <Car className="h-6 w-6" />, label: 'Fuel & Highway Tolls', desc: 'Road Trip Allocation' };
      case 'bike': return { icon: <Bike className="h-6 w-6" />, label: 'Bike Rental/Fuel', desc: 'Touring Logistics' };
      default: return { icon: <Plane className="h-6 w-6" />, label: 'Round Trip Flight', desc: 'Economy Class' };
    }
  };

  if (!trip) return null;

  const transportUI = getTransportUI();

  return (
    <div className="max-w-4xl mx-auto space-y-8">
      <div className="flex flex-col md:flex-row justify-between items-start md:items-center gap-4">
        <div>
          <h1 className="text-3xl font-headline font-bold">Booking Agent (Slot 1)</h1>
          <p className="text-muted-foreground">Agents secure Slot 1 bookings within your ₹{slot1BudgetLimit.toLocaleString()} limit.</p>
        </div>
        {!isBookingAll && (
          <Button 
            onClick={handleAutoBook} 
            size="lg" 
            disabled={selectedSegments.size === 0 || isBookingAll}
            className="bg-primary text-primary-foreground hover:bg-primary/90 rounded-full px-8 h-12 text-lg shadow-xl shadow-primary/20"
          >
            <Zap className="mr-2 h-5 w-5" /> 
            {progress === 100 ? "Re-Run Selected" : "Auto Book Selected"}
          </Button>
        )}
      </div>

      {isOverSlotBudget && (
        <Card className="border-destructive/50 bg-destructive/10">
          <CardContent className="p-4 flex items-center gap-3 text-destructive">
            <AlertCircle className="h-5 w-5" />
            <p className="text-sm font-bold">Warning: Selection exceeds Slot 1 (Bookings) budget of ₹{slot1BudgetLimit.toLocaleString()}.</p>
          </CardContent>
        </Card>
      )}

      {isBookingAll && (
        <Card className="glass-morphism border-primary/30 bg-primary/5 animate-pulse">
          <CardContent className="p-6 space-y-4">
            <div className="flex justify-between items-center text-primary">
               <span className="font-headline font-bold flex items-center gap-2">
                 <Loader2 className="h-5 w-5 animate-spin" /> Securing valid {trip.meta?.transportMode} options...
               </span>
               <span>{progress}%</span>
            </div>
            <Progress value={progress} className="h-2" />
          </CardContent>
        </Card>
      )}

      <div className="grid grid-cols-1 gap-6">
        {/* Dynamic Transport Card */}
        <Card className={`glass-morphism border-primary/20 transition-all duration-500 ${transportStatus === 'confirmed' ? 'border-green-500/50' : selectedSegments.has('transport') ? '' : 'opacity-60'}`}>
          <CardContent className="p-6">
            <div className="flex flex-col sm:flex-row justify-between gap-6 items-center">
              <div className="flex gap-4 items-center w-full sm:w-auto">
                <Checkbox 
                  id="check-transport" 
                  checked={selectedSegments.has('transport')} 
                  onCheckedChange={() => toggleSegment('transport')}
                  disabled={isBookingAll || transportStatus === 'confirmed'}
                />
                <div className={`h-12 w-12 rounded-xl flex items-center justify-center shrink-0 ${transportStatus === 'confirmed' ? 'bg-green-500/20 text-green-400' : 'bg-primary/20 text-primary'}`}>
                  {transportUI.icon}
                </div>
                <div>
                  <Label htmlFor="check-transport" className="text-xl font-headline font-bold cursor-pointer">{transportUI.label}</Label>
                  <p className="text-sm text-muted-foreground">{transportUI.desc} • Valid for {trip.meta?.transportMode}</p>
                </div>
              </div>
              <div className="flex items-center gap-8 w-full sm:w-auto justify-between sm:justify-end">
                <div className="text-right">
                  <p className="font-bold text-xl">₹{prices.transport.toLocaleString()}</p>
                  <p className="text-[10px] text-muted-foreground uppercase tracking-wider">Market Estimate</p>
                </div>
                <div className="w-32 flex justify-end">
                   {transportStatus === 'idle' && <Badge variant="outline">Idle</Badge>}
                   {transportStatus === 'booking' && <div className="flex items-center gap-2 text-primary text-sm animate-pulse"><Loader2 className="h-3 w-3 animate-spin" /> Booking...</div>}
                   {transportStatus === 'confirmed' && <div className="flex items-center gap-2 text-green-400 text-sm font-bold"><CheckCircle2 className="h-4 w-4" /> Confirmed</div>}
                   {transportStatus === 'skipped' && <div className="flex items-center gap-2 text-muted-foreground text-sm"><XCircle className="h-4 w-4" /> Skipped</div>}
                </div>
              </div>
            </div>
          </CardContent>
        </Card>

        {/* Hotel Card */}
        <Card className={`glass-morphism border-primary/20 transition-all duration-500 ${hotelStatus === 'confirmed' ? 'border-green-500/50' : selectedSegments.has('hotel') ? '' : 'opacity-60'}`}>
          <CardContent className="p-6">
            <div className="flex flex-col sm:flex-row justify-between gap-6 items-center">
              <div className="flex gap-4 items-center w-full sm:w-auto">
                <Checkbox 
                  id="check-hotel" 
                  checked={selectedSegments.has('hotel')} 
                  onCheckedChange={() => toggleSegment('hotel')}
                  disabled={isBookingAll || hotelStatus === 'confirmed'}
                />
                <div className={`h-12 w-12 rounded-xl flex items-center justify-center shrink-0 ${hotelStatus === 'confirmed' ? 'bg-green-500/20 text-green-400' : 'bg-primary/20 text-primary'}`}>
                  <Hotel className="h-6 w-6" />
                </div>
                <div>
                  <Label htmlFor="check-hotel" className="text-xl font-headline font-bold cursor-pointer">Best Value Stay</Label>
                  <p className="text-sm text-muted-foreground">{trip.meta?.numberOfDays} Nights in {trip.meta?.destination}</p>
                </div>
              </div>
              <div className="flex items-center gap-8 w-full sm:w-auto justify-between sm:justify-end">
                <div className="text-right">
                  <p className="font-bold text-xl">₹{prices.hotel.toLocaleString()}</p>
                  <p className="text-[10px] text-muted-foreground uppercase tracking-wider">Target Rate</p>
                </div>
                <div className="w-32 flex justify-end">
                   {hotelStatus === 'idle' && <Badge variant="outline">Idle</Badge>}
                   {hotelStatus === 'booking' && <div className="flex items-center gap-2 text-primary text-sm animate-pulse"><Loader2 className="h-3 w-3 animate-spin" /> Booking...</div>}
                   {hotelStatus === 'confirmed' && <div className="flex items-center gap-2 text-green-400 text-sm font-bold"><CheckCircle2 className="h-4 w-4" /> Confirmed</div>}
                </div>
              </div>
            </div>
          </CardContent>
        </Card>

        {/* Car Card */}
        <Card className={`glass-morphism border-primary/20 transition-all duration-500 ${carStatus === 'confirmed' ? 'border-green-500/50' : selectedSegments.has('car') ? '' : 'opacity-60'}`}>
          <CardContent className="p-6">
            <div className="flex flex-col sm:flex-row justify-between gap-6 items-center">
              <div className="flex gap-4 items-center w-full sm:w-auto">
                <Checkbox 
                  id="check-car" 
                  checked={selectedSegments.has('car')} 
                  onCheckedChange={() => toggleSegment('car')}
                  disabled={isBookingAll || carStatus === 'confirmed'}
                />
                <div className={`h-12 w-12 rounded-xl flex items-center justify-center shrink-0 ${carStatus === 'confirmed' ? 'bg-green-500/20 text-green-400' : 'bg-primary/20 text-primary'}`}>
                  <Car className="h-6 w-6" />
                </div>
                <div>
                  <Label htmlFor="check-car" className="text-xl font-headline font-bold cursor-pointer">Local Transport</Label>
                  <p className="text-sm text-muted-foreground">Commute within {trip.meta?.destination}</p>
                </div>
              </div>
              <div className="flex items-center gap-8 w-full sm:w-auto justify-between sm:justify-end">
                <div className="text-right">
                  <p className="font-bold text-xl">₹{prices.car.toLocaleString()}</p>
                  <p className="text-[10px] text-muted-foreground uppercase tracking-wider">Local Avg</p>
                </div>
                <div className="w-32 flex justify-end">
                   {carStatus === 'idle' && <Badge variant="outline">Idle</Badge>}
                   {carStatus === 'booking' && <div className="flex items-center gap-2 text-primary text-sm animate-pulse"><Loader2 className="h-3 w-3 animate-spin" /> Booking...</div>}
                   {carStatus === 'confirmed' && <div className="flex items-center gap-2 text-green-400 text-sm font-bold"><CheckCircle2 className="h-4 w-4" /> Confirmed</div>}
                </div>
              </div>
            </div>
          </CardContent>
        </Card>
      </div>

      <Card className="glass-morphism border-primary/20 bg-primary/5">
        <CardContent className="p-6 flex flex-col md:flex-row justify-between items-center gap-4">
          <div className="flex items-center gap-3">
            <Zap className="h-5 w-5 text-primary" />
            <p className="text-sm font-medium">Selected Slot 1 bookings total <strong>₹{totalBookingCost.toLocaleString()}</strong>.</p>
          </div>
          <div className="text-right">
            <p className="text-[10px] text-muted-foreground uppercase font-bold">Total Selection</p>
            <p className="text-2xl font-headline font-bold text-primary">₹{totalBookingCost.toLocaleString()}</p>
          </div>
        </CardContent>
      </Card>
    </div>
  );
}
