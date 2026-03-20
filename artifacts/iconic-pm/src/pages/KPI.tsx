import { Layout } from "@/components/layout/Layout";
import { useTasks } from "@/hooks/use-data";
import { LineChart, Line, XAxis, YAxis, CartesianGrid, Tooltip, ResponsiveContainer } from 'recharts';
import { Target, Users, Medal, AlertCircle } from "lucide-react";
import { motion } from "framer-motion";

export default function KPI() {
  const { data: tasks = [] } = useTasks();

  // Calculate team metrics
  const assignees = [...new Set(tasks.map(t => t.assignee).filter(Boolean))];
  const teamMetrics = assignees.map(assignee => {
    const userTasks = tasks.filter(t => t.assignee === assignee);
    const completed = userTasks.filter(t => t.status === 'done').length;
    const inProgress = userTasks.filter(t => t.status === 'inprogress').length;
    const rate = userTasks.length ? Math.round((completed / userTasks.length) * 100) : 0;
    return { name: assignee, total: userTasks.length, completed, inProgress, rate };
  }).sort((a, b) => b.rate - a.rate);

  // Mock historical data
  const historicalData = [
    { month: 'Jan', rate: 65 },
    { month: 'Feb', rate: 72 },
    { month: 'Mar', rate: 68 },
    { month: 'Apr', rate: 85 },
    { month: 'May', rate: 78 },
    { month: 'Jun', rate: 82 },
  ];

  return (
    <Layout>
      <div className="mb-8">
        <h1 className="text-3xl font-display font-bold text-foreground">KPI Dashboard</h1>
        <p className="text-muted-foreground mt-1">Monitor team velocity and completion trends.</p>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
        {/* Team Performance Grid */}
        <div className="lg:col-span-2">
          <div className="bg-card rounded-2xl border border-border shadow-sm p-6 mb-8">
            <h3 className="font-bold font-display text-lg mb-6 flex items-center gap-2">
              <Users className="w-5 h-5 text-primary" /> Team Performance
            </h3>
            
            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              {teamMetrics.map((member, i) => (
                <motion.div 
                  initial={{ opacity: 0, y: 10 }}
                  animate={{ opacity: 1, y: 0 }}
                  transition={{ delay: i * 0.1 }}
                  key={member.name} 
                  className="bg-muted/30 border border-border/50 rounded-xl p-5 hover:border-primary/30 transition-colors relative overflow-hidden"
                >
                  {i === 0 && (
                    <div className="absolute top-0 right-0 bg-gradient-to-bl from-amber-400 to-amber-600 text-white p-2 rounded-bl-xl shadow-md">
                      <Medal className="w-4 h-4" />
                    </div>
                  )}
                  <div className="flex justify-between items-center mb-4 pr-6">
                    <div className="flex items-center gap-3">
                      <div className="w-10 h-10 rounded-full bg-gradient-to-br from-primary to-accent flex items-center justify-center text-white font-bold shadow-inner">
                        {member.name.charAt(0).toUpperCase()}
                      </div>
                      <span className="font-bold text-foreground">{member.name}</span>
                    </div>
                    <span className={`text-2xl font-display font-bold ${member.rate >= 80 ? 'text-emerald-500' : member.rate >= 50 ? 'text-amber-500' : 'text-destructive'}`}>
                      {member.rate}%
                    </span>
                  </div>
                  
                  <div className="grid grid-cols-2 gap-4 mt-2 pt-4 border-t border-border/50">
                    <div>
                      <p className="text-xs text-muted-foreground uppercase font-bold tracking-wider mb-1">Total Tasks</p>
                      <p className="text-lg font-bold text-foreground">{member.total}</p>
                    </div>
                    <div>
                      <p className="text-xs text-muted-foreground uppercase font-bold tracking-wider mb-1">In Progress</p>
                      <p className="text-lg font-bold text-foreground">{member.inProgress}</p>
                    </div>
                  </div>
                </motion.div>
              ))}
              {teamMetrics.length === 0 && (
                <div className="col-span-full py-12 text-center text-muted-foreground bg-muted/20 rounded-xl border border-dashed border-border">
                  <AlertCircle className="w-10 h-10 mx-auto mb-3 opacity-20" />
                  <p>No team data available yet.</p>
                </div>
              )}
            </div>
          </div>
        </div>

        {/* Completion Trends Chart */}
        <div className="lg:col-span-1">
          <motion.div 
            initial={{ opacity: 0, x: 20 }}
            animate={{ opacity: 1, x: 0 }}
            className="bg-card rounded-2xl border border-border shadow-sm p-6 sticky top-24"
          >
            <h3 className="font-bold font-display text-lg mb-6 flex items-center gap-2">
              <Target className="w-5 h-5 text-accent" /> Completion Trends
            </h3>
            
            <div className="h-[300px] w-full">
              <ResponsiveContainer width="100%" height="100%">
                <LineChart data={historicalData} margin={{ top: 10, right: 10, left: -20, bottom: 0 }}>
                  <CartesianGrid strokeDasharray="3 3" vertical={false} stroke="hsl(var(--border))" />
                  <XAxis dataKey="month" axisLine={false} tickLine={false} tick={{fill: 'hsl(var(--muted-foreground))', fontSize: 12}} dy={10} />
                  <YAxis axisLine={false} tickLine={false} tick={{fill: 'hsl(var(--muted-foreground))', fontSize: 12}} domain={[0, 100]} />
                  <Tooltip 
                    contentStyle={{ backgroundColor: 'hsl(var(--card))', borderRadius: '12px', border: '1px solid hsl(var(--border))', boxShadow: '0 10px 15px -3px rgba(0, 0, 0, 0.1)' }}
                    itemStyle={{ fontWeight: 'bold' }}
                    formatter={(val) => [`${val}%`, 'Rate']}
                  />
                  <Line type="monotone" dataKey="rate" stroke="hsl(var(--primary))" strokeWidth={4} dot={{r: 5, strokeWidth: 2, fill: 'hsl(var(--card))'}} activeDot={{r: 8, fill: 'hsl(var(--primary))'}} />
                </LineChart>
              </ResponsiveContainer>
            </div>
            
            <div className="mt-6 pt-6 border-t border-border/50">
              <p className="text-sm text-muted-foreground leading-relaxed">
                Overall completion rate has increased by <span className="font-bold text-emerald-500">12%</span> over the last 6 months. Maintain current velocity to hit Q4 targets.
              </p>
            </div>
          </motion.div>
        </div>
      </div>
    </Layout>
  );
}
