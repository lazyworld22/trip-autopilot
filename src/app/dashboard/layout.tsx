
import DashboardSidebar from '@/components/layout/DashboardSidebar';

export default function DashboardLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  return (
    <div className="min-h-screen bg-background">
      <DashboardSidebar />
      <div className="md:ml-64 min-h-screen">
        <header className="md:hidden h-16 border-b border-white/10 flex items-center px-4 glass-morphism sticky top-0 z-50">
           <span className="font-headline font-bold text-xl">Trip Autopilot</span>
        </header>
        <main className="p-4 md:p-8">
          {children}
        </main>
      </div>
    </div>
  );
}
