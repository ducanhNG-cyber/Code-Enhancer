import { Layout } from "@/components/layout/Layout";
import { useTasks, useActivities, useCampaigns } from "@/hooks/use-data";
import { CheckCircle2, Clock, ListTodo, TrendingUp, Plus, Megaphone, Activity } from "lucide-react";
import { Link, useLocation } from "wouter";
import { motion } from "framer-motion";
import { formatDistanceToNow } from "date-fns";

export default function Dashboard() {
  const { data: tasks = [] } = useTasks();
  const { data: campaigns = [] } = useCampaigns();
  const { data: activities = [] } = useActivities();
  const [, setLocation] = useLocation();

  const inProgressTasks = tasks.filter(t => t.status === 'inprogress');
  const doneTasks = tasks.filter(t => t.status === 'done');
  const overdueTasks = tasks.filter(t => t.status !== 'done' && new Date(t.deadline) < new Date());
  
  const completionRate = tasks.length > 0 ? Math.round((doneTasks.length / tasks.length) * 100) : 0;

  const kpis = [
    { title: "Total Tasks", value: tasks.length, icon: ListTodo, color: "text-blue-500", bg: "bg-blue-500/10" },
    { title: "In Progress", value: inProgressTasks.length, icon: Clock, color: "text-amber-500", bg: "bg-amber-500/10" },
    { title: "Overdue", value: overdueTasks.length, icon: TrendingUp, color: "text-red-500", bg: "bg-red-500/10" },
    { title: "Completion", value: `${completionRate}%`, icon: CheckCircle2, color: "text-emerald-500", bg: "bg-emerald-500/10" },
  ];

  return (
    <Layout>
      <div className="flex justify-between items-end mb-8">
        <div>
          <h1 className="text-3xl font-display font-bold text-foreground">Dashboard</h1>
          <p className="text-muted-foreground mt-1">Welcome back. Here's what's happening today.</p>
        </div>
        <div className="flex gap-3">
          <button 
            onClick={() => setLocation('/tasks')}
            className="hidden sm:flex items-center gap-2 px-4 py-2 bg-card border border-border hover:border-primary hover:text-primary rounded-xl font-medium transition-all shadow-sm"
          >
            <Plus className="w-4 h-4" /> Task
          </button>
          <button 
            onClick={() => setLocation('/campaigns')}
            className="flex items-center gap-2 px-5 py-2.5 bg-gradient-to-r from-primary to-accent text-white rounded-xl font-bold shadow-lg shadow-primary/20 hover:shadow-xl hover:-translate-y-0.5 transition-all"
          >
            <Megaphone className="w-4 h-4" /> New Campaign
          </button>
        </div>
      </div>

      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4 md:gap-6 mb-8">
        {kpis.map((kpi, i) => (
          <motion.div 
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ delay: i * 0.1 }}
            key={i} 
            className="bg-card rounded-2xl p-6 border border-border shadow-sm hover:shadow-md transition-shadow relative overflow-hidden group"
          >
            <div className={`absolute -right-6 -top-6 w-24 h-24 rounded-full blur-2xl opacity-20 group-hover:opacity-40 transition-opacity ${kpi.bg.replace('/10', '')}`} />
            <div className="flex justify-between items-start mb-4 relative z-10">
              <div className={`p-3 rounded-xl ${kpi.bg}`}>
                <kpi.icon className={`w-6 h-6 ${kpi.color}`} />
              </div>
            </div>
            <div className="relative z-10">
              <h3 className="text-3xl font-bold font-display text-foreground">{kpi.value}</h3>
              <p className="text-sm font-medium text-muted-foreground mt-1">{kpi.title}</p>
            </div>
          </motion.div>
        ))}
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
        <motion.div 
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ delay: 0.4 }}
          className="lg:col-span-2 bg-card rounded-2xl border border-border shadow-sm overflow-hidden"
        >
          <div className="p-6 border-b border-border/50 flex justify-between items-center bg-muted/20">
            <h3 className="font-bold text-lg font-display flex items-center gap-2">
              <Megaphone className="w-5 h-5 text-primary" /> Active Campaigns
            </h3>
            <Link href="/campaigns" className="text-sm font-medium text-primary hover:underline">View All</Link>
          </div>
          <div className="p-6">
            {campaigns.length === 0 ? (
              <div className="text-center py-8 text-muted-foreground">No active campaigns found.</div>
            ) : (
              <div className="space-y-6">
                {campaigns.slice(0, 3).map(camp => {
                  const campTasks = tasks.filter(t => t.campaignId === camp.id);
                  const completed = campTasks.filter(t => t.status === 'done').length;
                  const progress = campTasks.length ? Math.round((completed / campTasks.length) * 100) : 0;
                  
                  return (
                    <div key={camp.id} className="group">
                      <div className="flex justify-between items-end mb-2">
                        <div>
                          <h4 className="font-bold text-foreground group-hover:text-primary transition-colors">{camp.name}</h4>
                          <p className="text-xs text-muted-foreground mt-0.5">{completed} of {campTasks.length} tasks completed</p>
                        </div>
                        <span className="font-bold text-sm text-primary">{progress}%</span>
                      </div>
                      <div className="h-2 w-full bg-muted rounded-full overflow-hidden">
                        <div 
                          className="h-full bg-gradient-to-r from-primary to-accent transition-all duration-1000 ease-out" 
                          style={{ width: `${progress}%` }} 
                        />
                      </div>
                    </div>
                  );
                })}
              </div>
            )}
          </div>
        </motion.div>

        <motion.div 
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ delay: 0.5 }}
          className="bg-card rounded-2xl border border-border shadow-sm flex flex-col"
        >
          <div className="p-6 border-b border-border/50 flex justify-between items-center bg-muted/20">
            <h3 className="font-bold text-lg font-display flex items-center gap-2">
              <Activity className="w-5 h-5 text-accent" /> Recent Activity
            </h3>
          </div>
          <div className="flex-1 overflow-y-auto p-6">
            <div className="space-y-6 relative before:absolute before:inset-y-0 before:left-[11px] before:w-[2px] before:bg-border/60">
              {activities.slice(0, 6).map((activity, i) => (
                <div key={activity.id} className="relative pl-8">
                  <div className="absolute left-0 top-1.5 w-[24px] h-[24px] bg-card border-2 border-primary rounded-full flex items-center justify-center z-10">
                    <div className="w-2 h-2 bg-primary rounded-full" />
                  </div>
                  <div>
                    <p className="text-sm font-medium text-foreground">
                      <span className="capitalize">{activity.action}</span> <span className="font-bold">{activity.subject}</span>
                    </p>
                    <p className="text-xs text-muted-foreground mt-1">
                      {formatDistanceToNow(new Date(activity.time), { addSuffix: true })}
                    </p>
                  </div>
                </div>
              ))}
              {activities.length === 0 && (
                <p className="text-muted-foreground text-center">No recent activity.</p>
              )}
            </div>
          </div>
        </motion.div>
      </div>
    </Layout>
  );
}
