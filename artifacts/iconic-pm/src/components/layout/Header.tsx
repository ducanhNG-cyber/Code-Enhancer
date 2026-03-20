import { Menu, Search, Bell, Moon, Sun, Clock, X, Activity } from "lucide-react";
import { useState, useEffect, useRef } from "react";
import { storage } from "@/lib/storage";
import { Activity as ActivityType } from "@/lib/types";
import { formatDistanceToNow } from "date-fns";

export function Header({ onMenuClick }: { onMenuClick: () => void }) {
  const [isDark, setIsDark] = useState(false);
  const [time, setTime] = useState(new Date());
  const [notifOpen, setNotifOpen] = useState(false);
  const [notifications, setNotifications] = useState<ActivityType[]>([]);
  const [unreadCount, setUnreadCount] = useState(0);
  const notifRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    const theme = localStorage.getItem('theme');
    if (theme === 'dark' || (!theme && window.matchMedia('(prefers-color-scheme: dark)').matches)) {
      setIsDark(true);
      document.documentElement.classList.add('dark');
    }
    const timer = setInterval(() => setTime(new Date()), 1000);
    return () => clearInterval(timer);
  }, []);

  useEffect(() => {
    const handleClickOutside = (e: MouseEvent) => {
      if (notifRef.current && !notifRef.current.contains(e.target as Node)) {
        setNotifOpen(false);
      }
    };
    document.addEventListener('mousedown', handleClickOutside);
    return () => document.removeEventListener('mousedown', handleClickOutside);
  }, []);

  useEffect(() => {
    const activities = storage.get<ActivityType[]>('activities', []);
    setNotifications(activities.slice(0, 10));
    const lastSeen = Number(localStorage.getItem('notif_last_seen') || '0');
    const newCount = activities.filter(a => new Date(a.time).getTime() > lastSeen).length;
    setUnreadCount(Math.min(newCount, 9));
  }, [notifOpen]);

  const toggleTheme = () => {
    if (isDark) {
      document.documentElement.classList.remove('dark');
      localStorage.setItem('theme', 'light');
      setIsDark(false);
    } else {
      document.documentElement.classList.add('dark');
      localStorage.setItem('theme', 'dark');
      setIsDark(true);
    }
  };

  const openNotifications = () => {
    const activities = storage.get<ActivityType[]>('activities', []);
    setNotifications(activities.slice(0, 10));
    setNotifOpen(true);
    localStorage.setItem('notif_last_seen', Date.now().toString());
    setUnreadCount(0);
  };

  return (
    <header className="h-20 bg-card border-b border-border/50 sticky top-0 z-30 px-4 sm:px-8 flex items-center justify-between glass-card rounded-none border-t-0 border-l-0 border-r-0">
      <div className="flex items-center gap-4">
        <button 
          onClick={onMenuClick}
          className="p-2 -ml-2 rounded-xl text-muted-foreground hover:bg-muted hover:text-foreground lg:hidden transition-colors"
        >
          <Menu className="w-6 h-6" />
        </button>
        
        <div className="hidden md:flex items-center gap-2 px-4 py-2 bg-muted/50 rounded-full border border-border/50 focus-within:border-primary/50 focus-within:bg-background transition-all focus-within:ring-4 focus-within:ring-primary/10 w-64 lg:w-96">
          <Search className="w-4 h-4 text-muted-foreground" />
          <input 
            type="text" 
            placeholder="Search tasks, campaigns..." 
            className="bg-transparent border-none outline-none text-sm w-full text-foreground placeholder:text-muted-foreground"
          />
        </div>
      </div>

      <div className="flex items-center gap-3 sm:gap-4">
        <div className="hidden sm:flex items-center gap-2 px-4 py-2 bg-primary/5 text-primary rounded-full border border-primary/10">
          <Clock className="w-4 h-4" />
          <span className="text-sm font-medium">
            {time.toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })}
          </span>
        </div>

        <button 
          onClick={toggleTheme}
          className="p-2.5 rounded-full text-muted-foreground hover:bg-muted hover:text-foreground transition-colors border border-transparent hover:border-border"
        >
          {isDark ? <Sun className="w-5 h-5" /> : <Moon className="w-5 h-5" />}
        </button>

        {/* Notification Bell */}
        <div className="relative" ref={notifRef}>
          <button 
            onClick={openNotifications}
            className="p-2.5 rounded-full text-muted-foreground hover:bg-muted hover:text-foreground transition-colors relative border border-transparent hover:border-border"
          >
            <Bell className="w-5 h-5" />
            {unreadCount > 0 && (
              <span className="absolute top-1.5 right-1.5 w-4 h-4 bg-destructive text-white text-[10px] font-bold rounded-full flex items-center justify-center border-2 border-card leading-none">
                {unreadCount}
              </span>
            )}
          </button>

          {notifOpen && (
            <div className="absolute right-0 top-full mt-2 w-80 bg-card border border-border rounded-2xl shadow-2xl overflow-hidden z-50">
              <div className="flex items-center justify-between px-5 py-4 border-b border-border/50 bg-muted/20">
                <div className="flex items-center gap-2">
                  <Activity className="w-4 h-4 text-primary" />
                  <h3 className="font-bold text-foreground">Recent Activity</h3>
                </div>
                <button onClick={() => setNotifOpen(false)} className="p-1 text-muted-foreground hover:text-foreground rounded-lg hover:bg-muted transition-colors">
                  <X className="w-4 h-4" />
                </button>
              </div>

              <div className="max-h-80 overflow-y-auto custom-scrollbar">
                {notifications.length === 0 ? (
                  <div className="py-10 text-center text-muted-foreground">
                    <Bell className="w-8 h-8 mx-auto mb-2 opacity-20" />
                    <p className="text-sm">No activity yet</p>
                  </div>
                ) : (
                  <div className="divide-y divide-border/50">
                    {notifications.map((notif, i) => (
                      <div key={notif.id} className="px-5 py-3.5 hover:bg-muted/30 transition-colors">
                        <div className="flex items-start gap-3">
                          <div className="w-2 h-2 rounded-full bg-primary mt-2 shrink-0" />
                          <div className="flex-1 min-w-0">
                            <p className="text-sm text-foreground">
                              <span className="capitalize">{notif.action}</span>{' '}
                              <span className="font-bold truncate">{notif.subject}</span>
                            </p>
                            <p className="text-xs text-muted-foreground mt-0.5">
                              {formatDistanceToNow(new Date(notif.time), { addSuffix: true })}
                            </p>
                          </div>
                        </div>
                      </div>
                    ))}
                  </div>
                )}
              </div>

              <div className="px-5 py-3 border-t border-border/50 bg-muted/10">
                <p className="text-xs text-muted-foreground text-center">
                  Showing last {notifications.length} activities
                </p>
              </div>
            </div>
          )}
        </div>
      </div>
    </header>
  );
}
