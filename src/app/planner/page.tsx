'use client';

import { useState } from 'react';
import { useRouter } from 'next/navigation';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from '@/components/ui/card';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select';
import { Mic, Send, Sparkles, Loader2, Plane, Train, Car, Bike, Languages, Tags } from 'lucide-react';
import { generateItinerary } from '@/ai/flows/itinerary-generator';
import { voiceTravelPlanner } from '@/ai/flows/voice-travel-planner';
import { useFirestore, useUser } from '@/firebase';
import { collection, addDoc, serverTimestamp } from 'firebase/firestore';
import { errorEmitter } from '@/firebase/error-emitter';
import { FirestorePermissionError } from '@/firebase/errors';

const languages = [
  { label: 'English', value: 'en' },
  { label: 'Hindi (हिन्दी)', value: 'hi' },
  { label: 'Telugu (తెలుగు)', value: 'te' },
  { label: 'Tamil (தமிழ்)', value: 'ta' },
  { label: 'Kannada (ಕನ್ನಡ)', value: 'kn' },
  { label: 'Bengali (বাংলা)', value: 'bn' },
];

export default function PlannerPage() {
  const router = useRouter();
  const db = useFirestore();
  const { user } = useUser();
  const [loading, setLoading] = useState(false);
  const [voiceMode, setVoiceMode] = useState(false);
  const [voiceQuery, setVoiceQuery] = useState('');
  const [selectedLang, setSelectedLang] = useState('en');

  const [formData, setFormData] = useState({
    destination: '',
    numberOfDays: 3,
    budget: 50000,
    numberOfPeople: 1,
    interests: 'sightseeing, food, nature',
    transportMode: 'flight',
    startDate: new Date().toISOString().split('T')[0],
    language: 'en'
  });

  const saveTripToFirestore = async (tripData: any) => {
    if (!user || !db) return;

    const tripsRef = collection(db, 'users', user.uid, 'trips');
    const fullTripData = {
      ...tripData,
      userId: user.uid,
      status: 'planned',
      createdAt: new Date().toISOString(),
      updatedAt: new Date().toISOString(),
      timestamp: serverTimestamp(),
    };

    addDoc(tripsRef, fullTripData).catch((error) => {
      errorEmitter.emit('permission-error', new FirestorePermissionError({
        path: tripsRef.path,
        operation: 'create',
        requestResourceData: fullTripData
      }));
    });
  };

  const handleManualSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setLoading(true);
    try {
      const interestsArray = formData.interests.split(',').map(i => i.trim()).filter(i => i !== '');
      const result = await generateItinerary({ 
        ...formData, 
        interests: interestsArray,
        language: selectedLang 
      });
      
      const tripToSave = { ...result, meta: formData };
      await saveTripToFirestore(tripToSave);
      localStorage.setItem('currentTrip', JSON.stringify(tripToSave));
      router.push('/dashboard');
    } catch (error) {
      console.error(error);
    } finally {
      setLoading(false);
    }
  };

  const handleVoiceSubmit = async () => {
    if (!voiceQuery) return;
    setLoading(true);
    try {
      const result = await voiceTravelPlanner({
        userRequestText: voiceQuery,
        inputLanguage: selectedLang,
        outputLanguage: selectedLang,
      });

      const tripToSave = {
        ...result.rawItineraryObject,
        itinerary: result.rawItineraryObject.dayWiseItinerary.map(d => ({
          day: d.day,
          date: new Date().toISOString().split('T')[0], // Fallback date
          activities: d.activities.map(a => a.description),
          foodSuggestions: d.foodSuggestions || [],
          estimatedDayCost: d.activities.reduce((sum, a) => sum + (a.estimatedCost || 0), 0)
        })),
        overallEstimatedCost: result.rawItineraryObject.totalEstimatedCost,
        meta: {
          destination: result.rawItineraryObject.destination,
          numberOfDays: result.rawItineraryObject.numberOfDays,
          budget: result.rawItineraryObject.budget,
          transportMode: result.rawItineraryObject.transportMode || 'flight',
          numberOfPeople: result.rawItineraryObject.numberOfPeople || 1,
          language: selectedLang,
          startDate: new Date().toISOString().split('T')[0],
        }
      };

      await saveTripToFirestore(tripToSave);
      localStorage.setItem('currentTrip', JSON.stringify(tripToSave));
      router.push('/dashboard');
    } catch (error) {
      console.error(error);
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="container max-w-4xl mx-auto py-12 px-4">
      <div className="flex flex-col items-center mb-12 text-center">
        <h1 className="text-4xl font-headline font-bold mb-4">Plan Your Adventure</h1>
        <p className="text-muted-foreground text-lg max-w-xl">
          Use our manual forms or simply speak your request in your preferred language.
        </p>
        
        <div className="flex gap-2 mt-6 p-1 bg-secondary rounded-full">
          <Button 
            variant={!voiceMode ? "default" : "ghost"} 
            className="rounded-full px-6"
            onClick={() => setVoiceMode(false)}
          >
            Manual Form
          </Button>
          <Button 
            variant={voiceMode ? "default" : "ghost"} 
            className="rounded-full px-6"
            onClick={() => setVoiceMode(true)}
          >
            Voice/Smart Input
          </Button>
        </div>
      </div>

      <div className="flex justify-center mb-8">
        <div className="flex items-center gap-3 p-3 bg-secondary/50 rounded-2xl border border-primary/10">
          <Languages className="h-5 w-5 text-primary" />
          <span className="text-sm font-medium">Select Language:</span>
          <Select value={selectedLang} onValueChange={setSelectedLang}>
            <SelectTrigger className="w-40 bg-background border-primary/20">
              <SelectValue />
            </SelectTrigger>
            <SelectContent>
              {languages.map(l => (
                <SelectItem key={l.value} value={l.value}>{l.label}</SelectItem>
              ))}
            </SelectContent>
          </Select>
        </div>
      </div>

      {!voiceMode ? (
        <Card className="glass-morphism border-primary/20">
          <CardHeader>
            <CardTitle className="font-headline">Trip Details</CardTitle>
            <CardDescription>Enter your preferences in ₹ (Rupees).</CardDescription>
          </CardHeader>
          <CardContent>
            <form onSubmit={handleManualSubmit} className="grid grid-cols-1 md:grid-cols-2 gap-6">
              <div className="space-y-2">
                <Label htmlFor="destination">Destination</Label>
                <Input 
                  id="destination" 
                  placeholder="e.g. Goa, Ladakh, Paris" 
                  required 
                  value={formData.destination}
                  onChange={(e) => setFormData({...formData, destination: e.target.value})}
                  className="bg-background/50"
                />
              </div>
              <div className="space-y-2">
                <Label htmlFor="startDate">Start Date</Label>
                <Input 
                  id="startDate" 
                  type="date" 
                  required 
                  value={formData.startDate}
                  onChange={(e) => setFormData({...formData, startDate: e.target.value})}
                  className="bg-background/50"
                />
              </div>
              <div className="space-y-2">
                <Label htmlFor="days">Number of Days</Label>
                <Input 
                  id="days" 
                  type="number" 
                  min="1" 
                  required 
                  value={formData.numberOfDays || ''}
                  onChange={(e) => {
                    const val = parseInt(e.target.value);
                    setFormData({...formData, numberOfDays: isNaN(val) ? 0 : val});
                  }}
                  className="bg-background/50"
                />
              </div>
              <div className="space-y-2">
                <Label htmlFor="budget">Total Budget (₹)</Label>
                <Input 
                  id="budget" 
                  type="number" 
                  min="0" 
                  required 
                  value={formData.budget || ''}
                  onChange={(e) => {
                    const val = parseInt(e.target.value);
                    setFormData({...formData, budget: isNaN(val) ? 0 : val});
                  }}
                  className="bg-background/50"
                />
              </div>
              <div className="space-y-2">
                <Label htmlFor="people">Number of People</Label>
                <Input 
                  id="people" 
                  type="number" 
                  min="1" 
                  required 
                  value={formData.numberOfPeople || ''}
                  onChange={(e) => {
                    const val = parseInt(e.target.value);
                    setFormData({...formData, numberOfPeople: isNaN(val) ? 0 : val});
                  }}
                  className="bg-background/50"
                />
              </div>
              <div className="space-y-2">
                <Label htmlFor="transport">Transport Mode</Label>
                <Select 
                  value={formData.transportMode}
                  onValueChange={(val) => setFormData({...formData, transportMode: val})}
                >
                  <SelectTrigger className="bg-background/50">
                    <SelectValue placeholder="Select transport" />
                  </SelectTrigger>
                  <SelectContent>
                    <SelectItem value="flight"><div className="flex items-center gap-2"><Plane className="h-4 w-4" /> Flight</div></SelectItem>
                    <SelectItem value="train"><div className="flex items-center gap-2"><Train className="h-4 w-4" /> Train</div></SelectItem>
                    <SelectItem value="car"><div className="flex items-center gap-2"><Car className="h-4 w-4" /> Car / Road Trip</div></SelectItem>
                    <SelectItem value="bike"><div className="flex items-center gap-2"><Bike className="h-4 w-4" /> Bike</div></SelectItem>
                  </SelectContent>
                </Select>
              </div>
              <div className="md:col-span-2 space-y-2">
                <Label htmlFor="interests" className="flex items-center gap-2">
                  <Tags className="h-4 w-4" /> Interests (comma separated)
                </Label>
                <Input 
                  id="interests" 
                  placeholder="e.g. food, adventure, nature, history" 
                  value={formData.interests}
                  onChange={(e) => setFormData({...formData, interests: e.target.value})}
                  className="bg-background/50"
                />
              </div>
              <div className="md:col-span-2">
                <Button type="submit" className="w-full bg-primary hover:bg-primary/90 text-primary-foreground h-12 text-lg rounded-xl" disabled={loading}>
                  {loading ? (
                    <>
                      <Loader2 className="mr-2 h-5 w-5 animate-spin" />
                      Our Agents are Planning...
                    </>
                  ) : (
                    <>
                      <Sparkles className="mr-2 h-5 w-5" />
                      Generate Travel Plan
                    </>
                  )}
                </Button>
              </div>
            </form>
          </CardContent>
        </Card>
      ) : (
        <Card className="glass-morphism border-accent/20">
          <CardHeader>
            <CardTitle className="font-headline">Voice & Smart Input</CardTitle>
            <CardDescription>Speak or type your request in any regional language.</CardDescription>
          </CardHeader>
          <CardContent className="space-y-6">
            <div className="relative">
              <textarea
                className="w-full h-40 p-6 rounded-2xl bg-background/50 border-accent/20 focus:border-accent outline-none text-xl resize-none placeholder:text-muted-foreground/50"
                placeholder={selectedLang === 'en' ? "e.g. Plan a 5 day beach trip to Bali for 2 people..." : "अपनी यात्रा योजना यहाँ लिखें..."}
                value={voiceQuery}
                onChange={(e) => setVoiceQuery(e.target.value)}
              />
              <Button 
                size="icon" 
                className="absolute bottom-4 right-4 h-12 w-12 rounded-full bg-accent text-accent-foreground hover:bg-accent/80"
                onClick={() => {
                  alert("Voice recording started (Simulated)");
                }}
              >
                <Mic className="h-6 w-6" />
              </Button>
            </div>
            <Button 
              className="w-full bg-accent hover:bg-accent/90 text-accent-foreground h-12 text-lg rounded-xl"
              onClick={handleVoiceSubmit}
              disabled={loading || !voiceQuery}
            >
              {loading ? (
                <>
                  <Loader2 className="mr-2 h-5 w-5 animate-spin" />
                  Processing Language...
                </>
              ) : (
                <>
                  <Send className="mr-2 h-5 w-5" />
                  Start AI Journey Planning
                </>
              )}
            </Button>
          </CardContent>
        </Card>
      )}
    </div>
  );
}
