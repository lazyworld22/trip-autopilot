'use client';

import { useState, useEffect, useMemo } from 'react';
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from '@/components/ui/card';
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
  XCircle
} from 'lucide-react';

type BookingStatus = 'idle' | 'booking' | 'confirmed' | 'skipped';

export default function BookingsPage() {
  const [trip, setTrip] = useState<any>(null);
  const [transportStatus, setTransportStatus] = useState<BookingStatus>('idle');
  const [hotelStatus, setHotelStatus] = useState<BookingStatus>('idle');
  const [carStatus, setCarStatus] = useState<BookingStatus>('idle');
  const [isBookingAll, setIsBookingAll] = useState(false);
  const [progress, setProgress] = useState(0);
  
  // Track which segments are selected for auto-booking
  const [selectedSegments, setSelectedSegments] = useState<Set<string>>(new Set(['transport', 'hotel', 'car']));

  useEffect(() => {
    const data = localStorage.getItem('currentTrip');
    if (data) {
      setTrip(JSON.parse(data));
    }
  }, []);

  // Calculate market-realistic prices based on trip metadata and transport mode
  const prices = useMemo(() => {
    if (!trip) return { transport: 0, hotel: 0, car: 0 };
    
    const days = trip.meta?.numberOfDays || 1;
    const people = trip.meta?.numberOfPeople || 1;
    const mode = trip.meta?.transportMode?.toLowerCase() || 'flight';
    
    // Simulated market logic based on mode
    let transportBase = 8000; // Default flight
    if (mode === 'train') transportBase = 2500;
    if (mode === 'car') transportBase = 4500;
    if (mode === 'bike') transportBase = 1500;

    const transportRate = transportBase + (Math.random() * 3000); 
    const hotelRate = 4500 + (Math.random() * 8000);
    const carRate = 1800 + (Math.random() * 3000);

    return {
      transport: Math.round(transportRate * people),
      hotel: Math.round(hotelRate * days),
      car: Math.round(carRate * days)
    };
  }, [trip]);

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

    // Filter to segments that are selected and not already confirmed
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
      // Simulate network latency/agent work
      await new Promise(r => setTimeout(r, 1500 + Math.random() * 1000));
      segment.setStatus('confirmed');
      currentProgress += step;
      setProgress(Math.min(Math.round(currentProgress), 100));
    }

    // Set unselected ones to 'skipped' if they weren't already idle/confirmed
    segments.forEach(s => {
      if (!selectedSegments.has(s.id) && s.status === 'idle') {
        s.setStatus('skipped');
      }
    });

    setIsBookingAll(false);
  };

  const getTransportUI = () => {
    const mode = trip?.meta?.transportMode?.toLowerCase() || 'flight';
    switch (mode) {
      case 'train': return { icon: <Train className="h-6 w-6" />, label: 'Express Train Ticket', desc: 'Reserved Seating' };
      case 'car': return { icon: <Car className="h-6 w-6" />, label: 'Primary Road Transport', desc: 'Fuel & Highway Permits' };
      case 'bike': return { icon: <Bike className="h-6 w-6" />, label: 'Motorbike Rental/Fuel', desc: 'Touring Class' };
      default: return { icon: <Plane className="h-6 w-6" />, label: 'Round Trip Flight', desc: 'Market Rate Economy' };
    }
  };

  if (!trip) return null;

  const transportUI = getTransportUI();

  return (
    <div className="max-w-4xl mx-auto space-y-8">
      <div className="flex flex-col md:flex-row justify-between items-start md:items-center gap-4">
        <div>
          <h1 className="text-3xl font-headline font-bold">Booking Agent</h1>
          <p className="text-muted-foreground">Select segments and let our AI agents secure your reservations at market rates.</p>
        </div>
        {!isBookingAll && (
          <Button 
            onClick={handleAutoBook} 
            size="lg" 
            disabled={selectedSegments.size === 0}
            className="bg-primary text-primary-foreground hover:bg-primary/90 rounded-full px-8 h-12 text-lg shadow-xl shadow-primary/20"
          >
            <Zap className="mr-2 h-5 w-5" /> 
            {progress === 100 ? "Re-Run Selected" : "Auto Book Selected"}
          </Button>
        )}
      </div>

      {isBookingAll && (
        <Card className="glass-morphism border-primary/30 bg-primary/5 animate-pulse">
          <CardContent className="p-6 space-y-4">
            <div className="flex justify-between items-center text-primary">
               <span className="font-headline font-bold flex items-center gap-2">
                 <Loader2 className="h-5 w-5 animate-spin" /> Agents working on your bookings...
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
                  <p className="text-sm text-muted-foreground">{transportUI.desc} • To {trip.meta?.destination}</p>
                </div>
              </div>
              <div className="flex items-center gap-8 w-full sm:w-auto justify-between sm:justify-end">
                <div className="text-right">
                  <p className="font-bold text-xl">₹{prices.transport.toLocaleString()}</p>
                  <p className="text-[10px] text-muted-foreground uppercase tracking-wider">Estimated Total</p>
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
                  <Label htmlFor="check-hotel" className="text-xl font-headline font-bold cursor-pointer">Premium Accommodation</Label>
                  <p className="text-sm text-muted-foreground">{trip.meta?.numberOfDays} Nights in {trip.meta?.destination}</p>
                </div>
              </div>
              <div className="flex items-center gap-8 w-full sm:w-auto justify-between sm:justify-end">
                <div className="text-right">
                  <p className="font-bold text-xl">₹{prices.hotel.toLocaleString()}</p>
                  <p className="text-[10px] text-muted-foreground uppercase tracking-wider">Market Rate</p>
                </div>
                <div className="w-32 flex justify-end">
                   {hotelStatus === 'idle' && <Badge variant="outline">Idle</Badge>}
                   {hotelStatus === 'booking' && <div className="flex items-center gap-2 text-primary text-sm animate-pulse"><Loader2 className="h-3 w-3 animate-spin" /> Booking...</div>}
                   {hotelStatus === 'confirmed' && <div className="flex items-center gap-2 text-green-400 text-sm font-bold"><CheckCircle2 className="h-4 w-4" /> Confirmed</div>}
                   {hotelStatus === 'skipped' && <div className="flex items-center gap-2 text-muted-foreground text-sm"><XCircle className="h-4 w-4" /> Skipped</div>}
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
                  <Label htmlFor="check-car" className="text-xl font-headline font-bold cursor-pointer">Rental Vehicle</Label>
                  <p className="text-sm text-muted-foreground">Self-drive • Local commute assistance</p>
                </div>
              </div>
              <div className="flex items-center gap-8 w-full sm:w-auto justify-between sm:justify-end">
                <div className="text-right">
                  <p className="font-bold text-xl">₹{prices.car.toLocaleString()}</p>
                  <p className="text-[10px] text-muted-foreground uppercase tracking-wider">Local Avg Rate</p>
                </div>
                <div className="w-32 flex justify-end">
                   {carStatus === 'idle' && <Badge variant="outline">Idle</Badge>}
                   {carStatus === 'booking' && <div className="flex items-center gap-2 text-primary text-sm animate-pulse"><Loader2 className="h-3 w-3 animate-spin" /> Booking...</div>}
                   {carStatus === 'confirmed' && <div className="flex items-center gap-2 text-green-400 text-sm font-bold"><CheckCircle2 className="h-4 w-4" /> Confirmed</div>}
                   {carStatus === 'skipped' && <div className="flex items-center gap-2 text-muted-foreground text-sm"><XCircle className="h-4 w-4" /> Skipped</div>}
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
            <p className="text-sm font-medium">Auto-booking allows you to confirm multiple travel segments simultaneously using our AI agents.</p>
          </div>
          <div className="text-right">
            <p className="text-[10px] text-muted-foreground uppercase font-bold">Total Agent Volume</p>
            <p className="text-2xl font-headline font-bold text-primary">₹{(prices.transport + prices.hotel + prices.car).toLocaleString()}</p>
          </div>
        </CardContent>
      </Card>
    </div>
  );
}
