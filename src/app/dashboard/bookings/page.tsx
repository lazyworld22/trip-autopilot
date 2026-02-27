
'use client';

import { useState, useEffect } from 'react';
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Badge } from '@/components/ui/badge';
import { Progress } from '@/components/ui/progress';
import { 
  Loader2, 
  CheckCircle2, 
  Plane, 
  Hotel, 
  Calendar, 
  Car, 
  ShieldCheck,
  Zap,
  ArrowRight
} from 'lucide-react';

type BookingStatus = 'idle' | 'booking' | 'confirmed';

export default function BookingsPage() {
  const [trip, setTrip] = useState<any>(null);
  const [flightStatus, setFlightStatus] = useState<BookingStatus>('idle');
  const [hotelStatus, setHotelStatus] = useState<BookingStatus>('idle');
  const [carStatus, setCarStatus] = useState<BookingStatus>('idle');
  const [isBookingAll, setIsBookingAll] = useState(false);
  const [progress, setProgress] = useState(0);

  useEffect(() => {
    const data = localStorage.getItem('currentTrip');
    if (data) {
      setTrip(JSON.parse(data));
    }
  }, []);

  const handleAutoBook = async () => {
    setIsBookingAll(true);
    setProgress(0);

    // Step 1: Flight
    setFlightStatus('booking');
    await new Promise(r => setTimeout(r, 1500));
    setFlightStatus('confirmed');
    setProgress(33);

    // Step 2: Hotel
    setHotelStatus('booking');
    await new Promise(r => setTimeout(r, 2000));
    setHotelStatus('confirmed');
    setProgress(66);

    // Step 3: Transport/Car
    setCarStatus('booking');
    await new Promise(r => setTimeout(r, 1200));
    setCarStatus('confirmed');
    setProgress(100);

    setIsBookingAll(false);
  };

  if (!trip) return null;

  return (
    <div className="max-w-4xl mx-auto space-y-8">
      <div className="flex flex-col md:flex-row justify-between items-start md:items-center gap-4">
        <div>
          <h1 className="text-3xl font-headline font-bold">Booking Agent</h1>
          <p className="text-muted-foreground">Simulate your trip reservations with agentic AI.</p>
        </div>
        {!isBookingAll && flightStatus !== 'confirmed' && (
          <Button onClick={handleAutoBook} size="lg" className="bg-accent text-accent-foreground hover:bg-accent/80 rounded-full px-8 h-12 text-lg shadow-xl shadow-accent/20">
            <Zap className="mr-2 h-5 w-5" /> Auto Book All
          </Button>
        )}
      </div>

      {isBookingAll && (
        <Card className="glass-morphism border-accent/30 bg-accent/5 animate-pulse">
          <CardContent className="p-6 space-y-4">
            <div className="flex justify-between items-center text-accent">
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
        {/* Flight Booking */}
        <Card className={`glass-morphism border-primary/20 transition-all duration-500 ${flightStatus === 'confirmed' ? 'border-green-500/50' : ''}`}>
          <CardContent className="p-6">
            <div className="flex flex-col sm:flex-row justify-between gap-6">
              <div className="flex gap-4">
                <div className={`h-12 w-12 rounded-xl flex items-center justify-center ${flightStatus === 'confirmed' ? 'bg-green-500/20 text-green-400' : 'bg-primary/20 text-primary'}`}>
                  <Plane className="h-6 w-6" />
                </div>
                <div>
                  <h3 className="text-xl font-headline font-bold">Round Trip Flight</h3>
                  <p className="text-sm text-muted-foreground">To {trip.meta?.destination} • Airline: AI Airways</p>
                </div>
              </div>
              <div className="flex items-center gap-4">
                <div className="text-right">
                  <p className="font-bold text-xl">$450</p>
                  <p className="text-xs text-muted-foreground">Non-refundable</p>
                </div>
                <div className="w-32 flex justify-end">
                   {flightStatus === 'idle' && <Badge variant="outline">Not Booked</Badge>}
                   {flightStatus === 'booking' && <div className="flex items-center gap-2 text-primary text-sm animate-pulse"><Loader2 className="h-3 w-3 animate-spin" /> Booking...</div>}
                   {flightStatus === 'confirmed' && <div className="flex items-center gap-2 text-green-400 text-sm font-bold"><CheckCircle2 className="h-4 w-4" /> Confirmed</div>}
                </div>
              </div>
            </div>
            {flightStatus === 'confirmed' && (
              <div className="mt-6 p-4 rounded-xl bg-white/5 border border-white/5 flex flex-col sm:flex-row justify-between items-center gap-4">
                <div className="flex items-center gap-4">
                   <div className="text-center">
                      <p className="text-[10px] text-muted-foreground uppercase">From</p>
                      <p className="font-bold">LHR</p>
                   </div>
                   <ArrowRight className="h-4 w-4 text-accent" />
                   <div className="text-center">
                      <p className="text-[10px] text-muted-foreground uppercase">To</p>
                      <p className="font-bold">{trip.meta?.destination.slice(0, 3).toUpperCase()}</p>
                   </div>
                </div>
                <Badge variant="secondary" className="bg-primary/20 text-primary">Ref: #TX-94021</Badge>
              </div>
            )}
          </CardContent>
        </Card>

        {/* Hotel Booking */}
        <Card className={`glass-morphism border-primary/20 transition-all duration-500 ${hotelStatus === 'confirmed' ? 'border-green-500/50' : ''}`}>
          <CardContent className="p-6">
            <div className="flex flex-col sm:flex-row justify-between gap-6">
              <div className="flex gap-4">
                <div className={`h-12 w-12 rounded-xl flex items-center justify-center ${hotelStatus === 'confirmed' ? 'bg-green-500/20 text-green-400' : 'bg-primary/20 text-primary'}`}>
                  <Hotel className="h-6 w-6" />
                </div>
                <div>
                  <h3 className="text-xl font-headline font-bold">Luxury Boutique Stay</h3>
                  <p className="text-sm text-muted-foreground">City Center • {trip.meta?.numberOfDays} Nights</p>
                </div>
              </div>
              <div className="flex items-center gap-4">
                <div className="text-right">
                  <p className="font-bold text-xl">$820</p>
                  <p className="text-xs text-muted-foreground">Breakfast Included</p>
                </div>
                <div className="w-32 flex justify-end">
                   {hotelStatus === 'idle' && <Badge variant="outline">Not Booked</Badge>}
                   {hotelStatus === 'booking' && <div className="flex items-center gap-2 text-primary text-sm animate-pulse"><Loader2 className="h-3 w-3 animate-spin" /> Booking...</div>}
                   {hotelStatus === 'confirmed' && <div className="flex items-center gap-2 text-green-400 text-sm font-bold"><CheckCircle2 className="h-4 w-4" /> Confirmed</div>}
                </div>
              </div>
            </div>
            {hotelStatus === 'confirmed' && (
              <div className="mt-6 p-4 rounded-xl bg-white/5 border border-white/5 grid grid-cols-2 sm:grid-cols-4 gap-4">
                 <div>
                    <p className="text-[10px] text-muted-foreground uppercase">Check In</p>
                    <p className="text-sm font-medium">{trip.meta?.startDate}</p>
                 </div>
                 <div>
                    <p className="text-[10px] text-muted-foreground uppercase">Room Type</p>
                    <p className="text-sm font-medium">Deluxe King</p>
                 </div>
                 <div>
                    <p className="text-[10px] text-muted-foreground uppercase">Confirmation</p>
                    <p className="text-sm font-medium text-accent">HT-88219</p>
                 </div>
                 <div className="flex justify-end items-center">
                    <img src="https://picsum.photos/seed/qr/100/100" className="h-10 w-10 rounded opacity-80" />
                 </div>
              </div>
            )}
          </CardContent>
        </Card>

        {/* Car Rental Booking */}
        <Card className={`glass-morphism border-primary/20 transition-all duration-500 ${carStatus === 'confirmed' ? 'border-green-500/50' : ''}`}>
          <CardContent className="p-6">
            <div className="flex flex-col sm:flex-row justify-between gap-6">
              <div className="flex gap-4">
                <div className={`h-12 w-12 rounded-xl flex items-center justify-center ${carStatus === 'confirmed' ? 'bg-green-500/20 text-green-400' : 'bg-primary/20 text-primary'}`}>
                  <Car className="h-6 w-6" />
                </div>
                <div>
                  <h3 className="text-xl font-headline font-bold">Premium Car Rental</h3>
                  <p className="text-sm text-muted-foreground">Self-drive • Airport Pickup</p>
                </div>
              </div>
              <div className="flex items-center gap-4">
                <div className="text-right">
                  <p className="font-bold text-xl">$150</p>
                  <p className="text-xs text-muted-foreground">Unlimited Mileage</p>
                </div>
                <div className="w-32 flex justify-end">
                   {carStatus === 'idle' && <Badge variant="outline">Not Booked</Badge>}
                   {carStatus === 'booking' && <div className="flex items-center gap-2 text-primary text-sm animate-pulse"><Loader2 className="h-3 w-3 animate-spin" /> Booking...</div>}
                   {carStatus === 'confirmed' && <div className="flex items-center gap-2 text-green-400 text-sm font-bold"><CheckCircle2 className="h-4 w-4" /> Confirmed</div>}
                </div>
              </div>
            </div>
          </CardContent>
        </Card>
      </div>

      <Card className="glass-morphism border-accent/20">
        <CardContent className="p-8 flex flex-col items-center text-center space-y-4">
           <div className="p-4 bg-accent/20 rounded-full">
              <ShieldCheck className="h-10 w-10 text-accent" />
           </div>
           <h2 className="text-2xl font-headline font-bold">Trip Guaranteed by AI</h2>
           <p className="text-muted-foreground max-w-lg">
             All bookings are managed by your personal agent cluster. We've optimized for the best cancellation policies and highest ratings.
           </p>
           <Button variant="outline" className="border-accent text-accent hover:bg-accent/10 rounded-full px-8">
             Manage Reservation Policies
           </Button>
        </CardContent>
      </Card>
    </div>
  );
}
