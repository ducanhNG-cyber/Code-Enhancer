import { Link, useLocation } from "wouter";
import { cn } from "@/lib/utils";
import { LayoutDashboard, CheckSquare, Megaphone, LineChart, Target, CalendarDays, BookOpen, LogOut, UserCircle2 } from "lucide-react";
import { useAuth } from "@/hooks/use-data";

const navItems = [
  { href: "/dashboard", label: "Dashboard", icon: LayoutDashboard },
  { href: "/tasks", label: "Task Management", icon: CheckSquare },
  { href: "/campaigns", label: "Campaigns", icon: Megaphone },
  { href: "/analytics", label: "Analytics", icon: LineChart },
  { href: "/kpi", label: "KPI Dashboard", icon: Target },
  { href: "/scheduler", label: "Content Scheduler", icon: CalendarDays },
  { href: "/knowledge", label: "Knowledge Hub", icon: BookOpen },
];

export function Sidebar({ isOpen, setIsOpen }: { isOpen: boolean, setIsOpen: (v: boolean) => void }) {
  const [location] = useLocation();
  const { user, logout } = useAuth();

  return (
    <>
      {/* Mobile Overlay */}
      {isOpen && (
        <div 
          className="fixed inset-0 bg-black/50 z-40 lg:hidden"
          onClick={() => setIsOpen(false)}
        />
      )}

      <aside className={cn(
        "fixed inset-y-0 left-0 z-50 w-72 bg-card border-r border-border/50 flex flex-col transition-transform duration-300 ease-in-out lg:translate-x-0 lg:static lg:h-screen shadow-2xl lg:shadow-none",
        isOpen ? "translate-x-0" : "-translate-x-full"
      )}>
        <div className="h-20 flex items-center px-6 bg-gradient-to-r from-primary to-secondary">
          <div className="flex items-center gap-3 text-white">
            <div className="w-8 h-8 rounded bg-white/20 flex items-center justify-center backdrop-blur-md">
              <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" className="w-5 h-5"><path d="M21 16V8a2 2 0 0 0-1-1.73l-7-4a2 2 0 0 0-2 0l-7 4A2 2 0 0 0 3 8v8a2 2 0 0 0 1 1.73l7 4a2 2 0 0 0 2 0l7-4A2 2 0 0 0 21 16z"></path><polyline points="3.27 6.96 12 12.01 20.73 6.96"></polyline><line x1="12" y1="22.08" x2="12" y2="12"></line></svg>
            </div>
            <span className="font-display font-bold text-2xl tracking-wide">ICONIC</span>
          </div>
        </div>

        <nav className="flex-1 py-6 px-4 space-y-1.5 overflow-y-auto">
          {navItems.map((item) => {
            const isActive = location === item.href;
            return (
              <Link 
                key={item.href} 
                href={item.href}
                className={cn(
                  "flex items-center gap-3 px-4 py-3 rounded-xl transition-all duration-200 group font-medium",
                  isActive 
                    ? "bg-primary/10 text-primary" 
                    : "text-muted-foreground hover:bg-muted hover:text-foreground"
                )}
                onClick={() => setIsOpen(false)}
              >
                <item.icon className={cn("w-5 h-5 transition-colors", isActive ? "text-primary" : "group-hover:text-foreground")} />
                {item.label}
              </Link>
            )
          })}
        </nav>

        <div className="p-4 border-t border-border/50 bg-muted/10">
          <Link
            href="/profile"
            onClick={() => setIsOpen(false)}
            className={cn(
              "flex items-center gap-3 p-3 rounded-xl border shadow-sm transition-all group cursor-pointer",
              location === '/profile'
                ? "bg-primary/10 border-primary/30"
                : "bg-background border-border hover:border-primary/40 hover:bg-primary/5"
            )}
          >
            <div className="w-10 h-10 rounded-full bg-gradient-to-br from-primary to-accent flex items-center justify-center text-white font-bold shadow-inner shrink-0">
              {user?.name ? user.name.charAt(0).toUpperCase() : 'U'}
            </div>
            <div className="flex-1 min-w-0">
              <p className={cn("text-sm font-bold truncate transition-colors", location === '/profile' ? 'text-primary' : 'text-foreground group-hover:text-primary')}>
                {user?.name || 'Demo User'}
              </p>
              <p className="text-xs text-muted-foreground truncate flex items-center gap-1">
                <UserCircle2 className="w-3 h-3 shrink-0" /> View Profile
              </p>
            </div>
            <button 
              onClick={(e) => { e.preventDefault(); e.stopPropagation(); logout.mutate(); }}
              className="p-2 text-muted-foreground hover:text-destructive hover:bg-destructive/10 rounded-lg transition-colors shrink-0"
              title="Log out"
            >
              <LogOut className="w-4 h-4" />
            </button>
          </Link>
        </div>
      </aside>
    </>
  );
}
