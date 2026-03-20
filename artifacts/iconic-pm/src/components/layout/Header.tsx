import { Menu, Search, Bell, Moon, Sun, Clock } from "lucide-react";
import { useState, useEffect } from "react";

export function Header({ onMenuClick }: { onMenuClick: () => void }) {
  const [isDark, setIsDark] = useState(false);
  const [time, setTime] = useState(new Date());

  useEffect(() => {
    // Check initial theme
    const theme = localStorage.getItem('theme');
    if (theme === 'dark' || (!theme && window.matchMedia('(prefers-color-scheme: dark)').matches)) {
      setIsDark(true);
      document.documentElement.classList.add('dark');
    }

    // Clock
    const timer = setInterval(() => setTime(new Date()), 1000);
    return () => clearInterval(timer);
  }, []);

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

        <button className="p-2.5 rounded-full text-muted-foreground hover:bg-muted hover:text-foreground transition-colors relative border border-transparent hover:border-border">
          <Bell className="w-5 h-5" />
          <span className="absolute top-2 right-2 w-2 h-2 bg-destructive rounded-full border-2 border-card"></span>
        </button>
      </div>
    </header>
  );
}
