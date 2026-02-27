'use client';

import { useState, useEffect } from 'react';
import Link from 'next/link';
import { usePathname, useRouter } from 'next/navigation';
import { 
  LayoutDashboard, 
  CalendarDays, 
  Wallet, 
  Map as MapIcon, 
  BookmarkCheck, 
  Bell, 
  Plane,
  Settings,
  LogOut,
  Zap,
  CloudSun,
  AlertCircle,
  ArrowRight
} from 'lucide-react';
import { cn } from '@/lib/utils';
import { useAuth } from '@/firebase';
import { signOut } from 'firebase/auth';
import { ModeToggle } from '@/components/mode-toggle';
import {
  Sheet,
  SheetContent,
  SheetHeader,
  SheetTitle,
  SheetDescription,
  SheetTrigger,
} from "@/components/ui/sheet";
import { Badge } from '@/components/ui/badge';
import { Button } from '@/components/ui/button';

const menuItems = [
  { name: 'Overview', icon: LayoutDashboard, href: '/dashboard' },
  { name: 'Trip Plan', icon: CalendarDays, href: '/dashboard/itinerary' },
  { name: 'Expenses', icon: Wallet, href: '/dashboard/expenses' },
  { name: 'Map & Route', icon: MapIcon, href: '/dashboard/map' },
  { name: 'Bookings', icon: BookmarkCheck, href: '/dashboard/bookings' },
];

export default function DashboardSidebar() {
  const pathname = usePathname();
  const router = useRouter();
  const auth = useAuth();
  const [trip, setTrip] = useState<any>(null);
  const [isNotificationsOpen, setIsNotificationsOpen] = useState(false);

  useEffect(() => {
    const data = localStorage.getItem('currentTrip');
    if (data) {
      setTrip(JSON.parse(data));
    }
  }, [pathname]); // Refresh trip data on navigation

  const handleLogout = async () => {
    try {
      await signOut(auth);
      router.push('/');
    } catch (error) {
      console.error('Logout failed:', error);
    }
  };

  const notifications = [
    {
      id: 1,
      title: 'Market Rates Updated',
      description: 'New real-time rates available for your Slot 1 bookings. Your travel plan can be further optimized.',
      icon: <Zap className="h-4 w-4 text-primary" />,
      action: '/dashboard/bookings',
      time: 'Just now'
    },
    {
      id: 2,
      title: 'Weather Optimization',
      description: 'Forecast for your Day 2 activities has improved. AI agents suggest adding outdoor experiences.',
      icon: <CloudSun className="h-4 w-4 text-accent" />,
      action: '/dashboard/itinerary',
      time: '2h ago'
    },
    {
      id: 3,
      title: 'Budget Audit Complete',
      description: `Your trip to ${trip?.meta?.destination || 'your destination'} is 100% valid within your ₹${trip?.meta?.budget?.toLocaleString() || '0'} limit.`,
      icon: <AlertCircle className="h-4 w-4 text-green-500" />,
      action: '/dashboard/expenses',
      time: '5h ago'
    }
  ];

  return (
    <aside className="hidden md:flex flex-col w-64 border-r border-border glass-morphism h-screen fixed top-0 left-0 z-40">
      <div className="p-6 flex items-center justify-between">
        <Link href="/" className="flex items-center gap-2">
          <Plane className="h-6 w-6 text-accent" />
          <span className="font-headline font-bold text-xl">Autopilot</span>
        </Link>
        <div className="flex items-center gap-2">
           <ModeToggle />
        </div>
      </div>

      <nav className="flex-1 px-4 space-y-1">
        {menuItems.map((item) => {
          const isActive = pathname === item.href;
          return (
            <Link
              key={item.name}
              href={item.href}
              className={cn(
                "flex items-center gap-3 px-4 py-3 rounded-xl transition-all duration-200",
                isActive 
                  ? "bg-primary text-primary-foreground font-medium shadow-lg shadow-primary/20" 
                  : "text-muted-foreground hover:bg-white/5 hover:text-foreground"
              )}
            >
              <item.icon className="h-5 w-5" />
              {item.name}
            </Link>
          );
        })}
      </nav>

      <div className="p-4 border-t border-border space-y-2">
        <Sheet open={isNotificationsOpen} onOpenChange={setIsNotificationsOpen}>
          <SheetTrigger asChild>
            <button className="flex items-center gap-3 px-4 py-3 w-full text-muted-foreground hover:bg-white/5 hover:text-foreground rounded-xl transition-colors">
              <Bell className="h-5 w-5" />
              <span>Notifications</span>
              <span className="ml-auto bg-accent text-accent-foreground text-[10px] font-bold px-1.5 py-0.5 rounded-full">
                {notifications.length}
              </span>
            </button>
          </SheetTrigger>
          <SheetContent side="right" className="glass-morphism border-primary/20 w-full sm:max-w-md">
            <SheetHeader className="mb-6">
              <SheetTitle className="text-2xl font-headline font-bold flex items-center gap-2">
                <Bell className="h-6 w-6 text-primary" /> Updates Available
              </SheetTitle>
              <SheetDescription>
                Live alerts and suggestions to enhance your {trip?.meta?.destination || 'trip'}.
              </SheetDescription>
            </SheetHeader>
            <div className="space-y-4">
              {notifications.map((notif) => (
                <div key={notif.id} className="p-4 rounded-2xl border border-white/10 bg-white/5 hover:bg-white/10 transition-colors group">
                  <div className="flex items-start gap-4">
                    <div className="p-2 rounded-xl bg-background/50 border border-white/5">
                      {notif.icon}
                    </div>
                    <div className="flex-1 space-y-1">
                      <div className="flex justify-between items-center">
                        <h4 className="text-sm font-bold">{notif.title}</h4>
                        <span className="text-[10px] text-muted-foreground">{notif.time}</span>
                      </div>
                      <p className="text-xs text-muted-foreground leading-relaxed">
                        {notif.description}
                      </p>
                      <Button 
                        variant="link" 
                        size="sm" 
                        className="p-0 h-auto text-xs text-primary font-bold group-hover:translate-x-1 transition-transform"
                        asChild
                        onClick={() => setIsNotificationsOpen(false)}
                      >
                        <Link href={notif.action}>
                          Take Action <ArrowRight className="ml-1 h-3 w-3" />
                        </Link>
                      </Button>
                    </div>
                  </div>
                </div>
              ))}
              
              {!trip && (
                <div className="text-center py-12 space-y-4">
                  <Plane className="h-12 w-12 text-muted-foreground/20 mx-auto" />
                  <p className="text-sm text-muted-foreground">No active trip updates found. Start planning to receive live market audits.</p>
                  <Button asChild variant="outline" className="rounded-full" onClick={() => setIsNotificationsOpen(false)}>
                    <Link href="/planner">Go to Planner</Link>
                  </Button>
                </div>
              )}
            </div>
          </SheetContent>
        </Sheet>

        <button className="flex items-center gap-3 px-4 py-3 w-full text-muted-foreground hover:bg-white/5 hover:text-foreground rounded-xl">
          <Settings className="h-5 w-5" />
          <span>Settings</span>
        </button>
        <button 
          onClick={handleLogout}
          className="flex items-center gap-3 px-4 py-3 w-full text-destructive hover:bg-destructive/10 rounded-xl transition-colors"
        >
          <LogOut className="h-5 w-5" />
          <span>Logout</span>
        </button>
      </div>
    </aside>
  );
}