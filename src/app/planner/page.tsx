'use client';

import { useState } from 'react';
import { useRouter } from 'next/navigation';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from '@/components/ui/card';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select';
import { Mic, Send, Sparkles, Loader2, Plane, Train, Car, Bike, Languages, Tags, Compass, Target } from 'lucide-react';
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
          date: new Date().toISOString().split('T')[0], 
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
    <div className="container max-w-5xl mx-auto py-20 px-4">
      <div className="flex flex-col items-center mb-16 text-center space-y-4">
        <div className="inline-flex items-center gap-2 bg-primary/10 border border-primary/20 px-4 py-1.5 rounded-full mb-2">
           <Compass className="h-4 w-4 text-primary animate-spin-slow" />
           <span className="text-xs font-bold uppercase tracking-widest text-primary">AI Mission Planning</span>
        </div>
        <h1 className="text-6xl font-headline font-bold tracking-tight">Plan Your Mission</h1>
        <p className="text-muted-foreground text-xl max-w-2xl font-medium">
          Initialize your tactical journey via structured inputs or utilize our multilingual voice intelligence system.
        </p>
        
        <div className="flex gap-2 mt-10 p-1.5 bg-secondary/80 backdrop-blur-sm rounded-full shadow-inner border border-white/5">
          <Button 
            variant={!voiceMode ? "default" : "ghost"} 
            className="rounded-full px-8 h-10 font-bold transition-all"
            onClick={() => setVoiceMode(false)}
          >
            Manual Matrix
          </Button>
          <Button 
            variant={voiceMode ? "default" : "ghost"} 
            className="rounded-full px-8 h-10 font-bold transition-all"
            onClick={() => setVoiceMode(true)}
          >
            Voice Intelligence
          </Button>
        </div>
      </div>

      <div className="flex justify-center mb-12">
        <div className="flex items-center gap-4 p-4 glass-morphism rounded-3xl border-primary/10 shadow-2xl">
          <div className="p-2 bg-primary/20 rounded-xl text-primary">
            <Languages className="h-5 w-5" />
          </div>
          <div className="space-y-0.5">
             <p className="text-[10px] font-bold uppercase tracking-widest text-muted-foreground">Neural Output Language</p>
             <Select value={selectedLang} onValueChange={setSelectedLang}>
              <SelectTrigger className="w-44 bg-transparent border-none p-0 h-auto focus:ring-0 text-lg font-bold">
                <SelectValue />
              </SelectTrigger>
              <SelectContent className="glass-morphism rounded-2xl">
                {languages.map(l => (
                  <SelectItem key={l.value} value={l.value} className="rounded-xl">{l.label}</SelectItem>
                ))}
              </SelectContent>
            </Select>
          </div>
        </div>
      </div>

      <div className="max-w-4xl mx-auto">
        {!voiceMode ? (
          <Card className="glass-morphism border-primary/10 rounded-[3rem] shadow-3xl overflow-hidden p-2">
            <CardHeader className="p-8 pb-4">
              <CardTitle className="text-3xl font-headline flex items-center gap-3">
                 <Target className="h-7 w-7 text-primary" />
                 Mission Parameters
              </CardTitle>
              <CardDescription className="text-base">Define your operational constraints. All financial audits are performed in ₹ (INR).</CardDescription>
            </CardHeader>
            <CardContent className="p-8 pt-4">
              <form onSubmit={handleManualSubmit} className="grid grid-cols-1 md:grid-cols-2 gap-8">
                <div className="space-y-3">
                  <Label htmlFor="destination" className="text-xs font-bold uppercase tracking-widest text-muted-foreground ml-1">Destination Target</Label>
                  <Input 
                    id="destination" 
                    placeholder="e.g. Goa, Ladakh, Tokyo" 
                    required 
                    value={formData.destination}
                    onChange={(e) => setFormData({...formData, destination: e.target.value})}
                    className="bg-background/40 border-primary/10 h-12 rounded-2xl text-lg focus:ring-primary shadow-inner"
                  />
                </div>
                <div className="space-y-3">
                  <Label htmlFor="startDate" className="text-xs font-bold uppercase tracking-widest text-muted-foreground ml-1">Commencement Date</Label>
                  <Input 
                    id="startDate" 
                    type="date" 
                    required 
                    value={formData.startDate}
                    onChange={(e) => setFormData({...formData, startDate: e.target.value})}
                    className="bg-background/40 border-primary/10 h-12 rounded-2xl text-lg focus:ring-primary shadow-inner"
                  />
                </div>
                <div className="space-y-3">
                  <Label htmlFor="days" className="text-xs font-bold uppercase tracking-widest text-muted-foreground ml-1">Mission Duration (Days)</Label>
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
                    className="bg-background/40 border-primary/10 h-12 rounded-2xl text-lg focus:ring-primary shadow-inner"
                  />
                </div>
                <div className="space-y-3">
                  <Label htmlFor="budget" className="text-xs font-bold uppercase tracking-widest text-muted-foreground ml-1">Total Cap. Budget (₹)</Label>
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
                    className="bg-background/40 border-primary/10 h-12 rounded-2xl text-lg focus:ring-primary shadow-inner"
                  />
                </div>
                <div className="space-y-3">
                  <Label htmlFor="people" className="text-xs font-bold uppercase tracking-widest text-muted-foreground ml-1">Total Personnel</Label>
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
                    className="bg-background/40 border-primary/10 h-12 rounded-2xl text-lg focus:ring-primary shadow-inner"
                  />
                </div>
                <div className="space-y-3">
                  <Label htmlFor="transport" className="text-xs font-bold uppercase tracking-widest text-muted-foreground ml-1">Transport Protocol</Label>
                  <Select 
                    value={formData.transportMode}
                    onValueChange={(val) => setFormData({...formData, transportMode: val})}
                  >
                    <SelectTrigger className="bg-background/40 border-primary/10 h-12 rounded-2xl text-lg focus:ring-primary shadow-inner">
                      <SelectValue placeholder="Select protocol" />
                    </SelectTrigger>
                    <SelectContent className="glass-morphism rounded-2xl">
                      <SelectItem value="flight" className="rounded-xl"><div className="flex items-center gap-3"><Plane className="h-5 w-5 text-primary" /> Flight Engagement</div></SelectItem>
                      <SelectItem value="train" className="rounded-xl"><div className="flex items-center gap-3"><Train className="h-5 w-5 text-primary" /> Rail Network</div></SelectItem>
                      <SelectItem value="car" className="rounded-xl"><div className="flex items-center gap-3"><Car className="h-5 w-5 text-primary" /> Surface Road Trip</div></SelectItem>
                      <SelectItem value="bike" className="rounded-xl"><div className="flex items-center gap-3"><Bike className="h-5 w-5 text-primary" /> Two-Wheeled Recon</div></SelectItem>
                    </SelectContent>
                  </Select>
                </div>
                <div className="md:col-span-2 space-y-3">
                  <Label htmlFor="interests" className="text-xs font-bold uppercase tracking-widest text-muted-foreground ml-1 flex items-center gap-2">
                    <Tags className="h-4 w-4" /> Operational Interests (comma separated)
                  </Label>
                  <Input 
                    id="interests" 
                    placeholder="e.g. gastronomy, adrenaline, history, topography" 
                    value={formData.interests}
                    onChange={(e) => setFormData({...formData, interests: e.target.value})}
                    className="bg-background/40 border-primary/10 h-12 rounded-2xl text-lg focus:ring-primary shadow-inner"
                  />
                </div>
                <div className="md:col-span-2 pt-6">
                  <Button type="submit" className="w-full bg-primary hover:bg-primary/90 text-primary-foreground h-16 text-xl rounded-[2rem] shadow-2xl shadow-primary/20 transition-all font-bold" disabled={loading}>
                    {loading ? (
                      <>
                        <Loader2 className="mr-3 h-6 w-6 animate-spin" />
                        Auditing Global Markets...
                      </>
                    ) : (
                      <>
                        <Sparkles className="mr-3 h-6 w-6" />
                        Initialize Trip Mission
                      </>
                    )}
                  </Button>
                </div>
              </form>
            </CardContent>
          </Card>
        ) : (
          <Card className="glass-morphism border-accent/20 rounded-[3rem] shadow-3xl overflow-hidden p-4">
            <CardHeader className="p-8 pb-4">
              <CardTitle className="text-3xl font-headline flex items-center gap-3">
                 <Mic className="h-7 w-7 text-accent" />
                 Neural Voice Input
              </CardTitle>
              <CardDescription className="text-base">Dictate or articulate your travel mission in any regional language for instant AI audit.</CardDescription>
            </CardHeader>
            <CardContent className="p-8 pt-4 space-y-8">
              <div className="relative group">
                <textarea
                  className="w-full h-56 p-8 rounded-[2.5rem] bg-background/40 border border-accent/10 focus:border-accent outline-none text-2xl resize-none placeholder:text-muted-foreground/30 shadow-inner transition-all group-hover:bg-background/50"
                  placeholder={selectedLang === 'en' ? "e.g. Plan a high-adrenaline 7 day trek in Leh for 4 units, budget 1 lakh..." : "अपनी यात्रा योजना यहाँ विस्तार से लिखें..."}
                  value={voiceQuery}
                  onChange={(e) => setVoiceQuery(e.target.value)}
                />
                <Button 
                  size="icon" 
                  className="absolute bottom-6 right-6 h-16 w-16 rounded-full bg-accent text-accent-foreground hover:bg-accent/80 shadow-2xl animate-pulse"
                  onClick={() => {
                    alert("Voice recording started (Neural Engine Active)");
                  }}
                >
                  <Mic className="h-8 w-8" />
                </Button>
              </div>
              <Button 
                className="w-full bg-accent hover:bg-accent/90 text-accent-foreground h-16 text-xl rounded-[2rem] shadow-2xl shadow-accent/20 transition-all font-bold"
                onClick={handleVoiceSubmit}
                disabled={loading || !voiceQuery}
              >
                {loading ? (
                  <>
                    <Loader2 className="mr-3 h-6 w-6 animate-spin" />
                    Decoding Neural Signals...
                  </>
                ) : (
                  <>
                    <Send className="mr-3 h-6 w-6" />
                    Engage AI Mission Planning
                  </>
                )}
              </Button>
              
              <div className="flex items-center justify-center gap-6 pt-4 opacity-50 grayscale hover:grayscale-0 transition-all">
                 <div className="flex flex-col items-center gap-2">
                    <Plane className="h-5 w-5" />
                    <span className="text-[8px] font-bold uppercase tracking-widest">Aviation</span>
                 </div>
                 <div className="h-4 w-[1px] bg-border" />
                 <div className="flex flex-col items-center gap-2">
                    <Banknote className="h-5 w-5" />
                    <span className="text-[8px] font-bold uppercase tracking-widest">Budget</span>
                 </div>
                 <div className="h-4 w-[1px] bg-border" />
                 <div className="flex flex-col items-center gap-2">
                    <CloudSun className="h-5 w-5" />
                    <span className="text-[8px] font-bold uppercase tracking-widest">Climate</span>
                 </div>
              </div>
            </CardContent>
          </Card>
        )}
      </div>
    </div>
  );
}