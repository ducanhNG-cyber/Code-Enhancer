import { useState } from 'react';
import { useAuth } from '@/hooks/use-data';
import { useLocation } from 'wouter';
import { motion } from 'framer-motion';
import { ArrowRight, CheckCircle2, LayoutDashboard, Target, Users, Zap } from 'lucide-react';

export default function Landing() {
  const [isLogin, setIsLogin] = useState(true);
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [name, setName] = useState('');
  
  const { login } = useAuth();
  const [, setLocation] = useLocation();

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    login.mutate(
      { email: email || 'demo@example.com', name: name || email.split('@')[0] || 'Demo User' },
      { onSuccess: () => setLocation('/dashboard') }
    );
  };

  const fillDemo = () => {
    setEmail('demo@example.com');
    setPassword('demo123');
  };

  return (
    <div className="min-h-screen bg-background text-foreground relative overflow-hidden flex flex-col">
      {/* Background Image & Overlay */}
      <div className="absolute inset-0 z-0">
        <img 
          src={`${import.meta.env.BASE_URL}images/hero-bg.png`} 
          alt="Hero Background" 
          className="w-full h-full object-cover opacity-20 dark:opacity-30 mix-blend-overlay"
        />
        <div className="absolute inset-0 bg-gradient-to-br from-background/90 via-background/60 to-background/90" />
      </div>

      <header className="relative z-10 p-6 flex justify-between items-center max-w-7xl mx-auto w-full">
        <div className="flex items-center gap-2 text-primary">
          <div className="w-10 h-10 rounded-xl bg-gradient-to-br from-primary to-accent flex items-center justify-center text-white shadow-lg shadow-primary/20">
            <Zap className="w-6 h-6" />
          </div>
          <span className="font-display font-extrabold text-2xl tracking-tight text-foreground">ICONIC</span>
        </div>
        <button 
          onClick={() => setIsLogin(!isLogin)}
          className="px-5 py-2.5 rounded-full font-semibold text-sm bg-muted hover:bg-muted/80 text-foreground transition-colors"
        >
          {isLogin ? "Create Account" : "Sign In"}
        </button>
      </header>

      <main className="relative z-10 flex-1 flex flex-col lg:flex-row items-center justify-center gap-12 max-w-7xl mx-auto w-full px-6 py-12">
        <motion.div 
          initial={{ opacity: 0, x: -30 }}
          animate={{ opacity: 1, x: 0 }}
          transition={{ duration: 0.6 }}
          className="flex-1 text-center lg:text-left"
        >
          <div className="inline-flex items-center gap-2 px-3 py-1.5 rounded-full bg-primary/10 text-primary text-sm font-semibold mb-6 border border-primary/20">
            <span className="relative flex h-2 w-2">
              <span className="animate-ping absolute inline-flex h-full w-full rounded-full bg-primary opacity-75"></span>
              <span className="relative inline-flex rounded-full h-2 w-2 bg-primary"></span>
            </span>
            v2.0 is live now
          </div>
          <h1 className="font-display text-5xl lg:text-7xl font-extrabold leading-tight tracking-tight mb-6">
            Manage projects with <span className="text-transparent bg-clip-text bg-gradient-to-r from-primary to-accent">iconic precision.</span>
          </h1>
          <p className="text-lg lg:text-xl text-muted-foreground mb-10 max-w-2xl mx-auto lg:mx-0">
            The all-in-one platform for modern teams. Streamline workflows, track marketing campaigns, and hit your KPIs faster than ever before.
          </p>

          <div className="grid grid-cols-2 gap-4 max-w-lg mx-auto lg:mx-0">
            {[
              { icon: LayoutDashboard, text: "Intuitive Kanban" },
              { icon: Target, text: "ROI Analytics" },
              { icon: Users, text: "Team Sync" },
              { icon: CheckCircle2, text: "Goal Tracking" }
            ].map((f, i) => (
              <div key={i} className="flex items-center gap-2 text-muted-foreground font-medium">
                <f.icon className="w-5 h-5 text-primary" />
                {f.text}
              </div>
            ))}
          </div>
        </motion.div>

        <motion.div 
          initial={{ opacity: 0, scale: 0.95 }}
          animate={{ opacity: 1, scale: 1 }}
          transition={{ duration: 0.6, delay: 0.1 }}
          className="w-full max-w-md"
        >
          <div className="bg-card/80 backdrop-blur-xl p-8 rounded-3xl shadow-2xl border border-border/50">
            <h2 className="font-display text-2xl font-bold mb-2">
              {isLogin ? "Welcome back" : "Get started"}
            </h2>
            <p className="text-muted-foreground text-sm mb-8">
              {isLogin ? "Enter your details to access your dashboard." : "Create an account to manage your projects."}
            </p>

            <form onSubmit={handleSubmit} className="space-y-4">
              {!isLogin && (
                <div>
                  <label className="block text-sm font-medium mb-1.5 text-foreground">Full Name</label>
                  <input 
                    type="text"
                    required
                    value={name}
                    onChange={e => setName(e.target.value)}
                    className="w-full px-4 py-3 rounded-xl bg-background border-2 border-border focus:border-primary focus:ring-4 focus:ring-primary/10 transition-all outline-none"
                    placeholder="John Doe"
                  />
                </div>
              )}
              <div>
                <label className="block text-sm font-medium mb-1.5 text-foreground">Work Email</label>
                <input 
                  type="email"
                  required
                  value={email}
                  onChange={e => setEmail(e.target.value)}
                  className="w-full px-4 py-3 rounded-xl bg-background border-2 border-border focus:border-primary focus:ring-4 focus:ring-primary/10 transition-all outline-none"
                  placeholder="name@company.com"
                />
              </div>
              <div>
                <label className="block text-sm font-medium mb-1.5 text-foreground">Password</label>
                <input 
                  type="password"
                  required
                  value={password}
                  onChange={e => setPassword(e.target.value)}
                  className="w-full px-4 py-3 rounded-xl bg-background border-2 border-border focus:border-primary focus:ring-4 focus:ring-primary/10 transition-all outline-none"
                  placeholder="••••••••"
                />
              </div>
              
              <button 
                type="submit"
                className="w-full py-3.5 rounded-xl bg-gradient-to-r from-primary to-accent text-white font-bold shadow-lg shadow-primary/25 hover:shadow-xl hover:shadow-primary/40 hover:-translate-y-0.5 transition-all flex items-center justify-center gap-2 group mt-2"
              >
                {isLogin ? "Sign In" : "Create Account"}
                <ArrowRight className="w-5 h-5 group-hover:translate-x-1 transition-transform" />
              </button>
            </form>

            <div className="mt-8 pt-6 border-t border-border/50 text-center">
              <p className="text-sm text-muted-foreground mb-4">Just looking around?</p>
              <button 
                onClick={fillDemo}
                className="text-sm font-bold text-primary hover:text-accent transition-colors underline underline-offset-4"
              >
                Use Demo Credentials
              </button>
            </div>
          </div>
        </motion.div>
      </main>
    </div>
  );
}
