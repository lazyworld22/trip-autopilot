'use client';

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
  LogOut
} from 'lucide-react';
import { cn } from '@/lib/utils';
import { useAuth } from '@/firebase';
import { signOut } from 'firebase/auth';
import { ModeToggle } from '@/components/mode-toggle';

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

  const handleLogout = async () => {
    try {
      await signOut(auth);
      router.push('/');
    } catch (error) {
      console.error('Logout failed:', error);
    }
  };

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
        <button className="flex items-center gap-3 px-4 py-3 w-full text-muted-foreground hover:bg-white/5 hover:text-foreground rounded-xl">
          <Bell className="h-5 w-5" />
          <span>Notifications</span>
          <span className="ml-auto bg-accent text-accent-foreground text-[10px] font-bold px-1.5 py-0.5 rounded-full">3</span>
        </button>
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
