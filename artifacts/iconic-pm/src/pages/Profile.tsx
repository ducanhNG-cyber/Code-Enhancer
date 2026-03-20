import { Layout } from "@/components/layout/Layout";
import { useAuth, useTasks, useCampaigns, useActivities } from "@/hooks/use-data";
import { useState } from "react";
import { storage } from "@/lib/storage";
import { useQueryClient } from "@tanstack/react-query";
import { User, CheckCircle2, Clock, AlertTriangle, ListTodo, Megaphone, Edit2, Save, X, Activity, Mail, UserCircle2 } from "lucide-react";
import { format, formatDistanceToNow } from "date-fns";
import { cn } from "@/lib/utils";
import { motion } from "framer-motion";

export default function Profile() {
  const { user } = useAuth();
  const { data: tasks = [] } = useTasks();
  const { data: campaigns = [] } = useCampaigns();
  const { data: activities = [] } = useActivities();
  const queryClient = useQueryClient();

  const [isEditing, setIsEditing] = useState(false);
  const [editName, setEditName] = useState(user?.name || '');
  const [editEmail, setEditEmail] = useState(user?.email || '');

  const myTasks = tasks.filter(t => t.assignee === user?.name);
  const completedTasks = myTasks.filter(t => t.status === 'done');
  const inProgressTasks = myTasks.filter(t => t.status === 'inprogress');
  const overdueTasks = myTasks.filter(t => t.status !== 'done' && new Date(t.deadline) < new Date());
  const completionRate = myTasks.length ? Math.round((completedTasks.length / myTasks.length) * 100) : 0;

  const myCampaigns = campaigns.filter(c =>
    c.team && c.team.split(',').map(s => s.trim()).some(m => m.toLowerCase() === user?.name?.toLowerCase())
  );

  const handleSave = () => {
    if (!user) return;
    const updated = { ...user, name: editName.trim() || user.name, email: editEmail.trim() || user.email };
    storage.set('currentUser', updated);
    queryClient.invalidateQueries({ queryKey: ['currentUser'] });
    setIsEditing(false);
  };

  const handleCancel = () => {
    setEditName(user?.name || '');
    setEditEmail(user?.email || '');
    setIsEditing(false);
  };

  const avatarLetter = (user?.name || 'U').charAt(0).toUpperCase();

  const stats = [
    { title: "Total Assigned", value: myTasks.length, icon: ListTodo, color: "text-blue-500", bg: "bg-blue-500/10" },
    { title: "Completed", value: completedTasks.length, icon: CheckCircle2, color: "text-emerald-500", bg: "bg-emerald-500/10" },
    { title: "In Progress", value: inProgressTasks.length, icon: Clock, color: "text-amber-500", bg: "bg-amber-500/10" },
    { title: "Overdue", value: overdueTasks.length, icon: AlertTriangle, color: "text-destructive", bg: "bg-destructive/10" },
  ];

  const getPriorityColor = (p: string) => {
    if (p === 'high') return 'text-destructive bg-destructive/10 border-destructive/20';
    if (p === 'medium') return 'text-amber-600 bg-amber-500/10 border-amber-500/20';
    return 'text-emerald-600 bg-emerald-500/10 border-emerald-500/20';
  };

  const getStatusColor = (s: string) => {
    if (s === 'done') return 'text-emerald-600 bg-emerald-500/10';
    if (s === 'inprogress') return 'text-blue-600 bg-blue-500/10';
    if (s === 'review') return 'text-amber-600 bg-amber-500/10';
    return 'text-slate-600 bg-slate-500/10';
  };

  return (
    <Layout>
      <div className="mb-8 flex items-center justify-between">
        <div>
          <h1 className="text-3xl font-display font-bold text-foreground">My Profile</h1>
          <p className="text-muted-foreground mt-1">View and manage your account details and performance.</p>
        </div>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
        {/* Profile Card */}
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          className="lg:col-span-1"
        >
          <div className="bg-card rounded-2xl border border-border shadow-sm overflow-hidden">
            {/* Header gradient */}
            <div className="h-28 bg-gradient-to-r from-primary to-accent relative">
              <div className="absolute inset-0 opacity-20" style={{backgroundImage: 'radial-gradient(circle at 20% 50%, white 1px, transparent 1px), radial-gradient(circle at 80% 20%, white 1px, transparent 1px)', backgroundSize: '30px 30px'}} />
            </div>

            <div className="px-6 pb-6 -mt-14 relative">
              <div className="w-24 h-24 rounded-2xl bg-gradient-to-br from-primary to-accent flex items-center justify-center text-white text-4xl font-bold shadow-xl border-4 border-card mb-4">
                {avatarLetter}
              </div>

              {isEditing ? (
                <div className="space-y-3">
                  <div>
                    <label className="block text-xs font-medium text-muted-foreground mb-1">Full Name</label>
                    <input
                      value={editName}
                      onChange={e => setEditName(e.target.value)}
                      className="w-full px-3 py-2 rounded-xl bg-background border border-border focus:border-primary focus:ring-2 focus:ring-primary/20 outline-none text-sm"
                    />
                  </div>
                  <div>
                    <label className="block text-xs font-medium text-muted-foreground mb-1">Email</label>
                    <input
                      type="email"
                      value={editEmail}
                      onChange={e => setEditEmail(e.target.value)}
                      className="w-full px-3 py-2 rounded-xl bg-background border border-border focus:border-primary focus:ring-2 focus:ring-primary/20 outline-none text-sm"
                    />
                  </div>
                  <div className="flex gap-2 pt-1">
                    <button onClick={handleSave} className="flex-1 flex items-center justify-center gap-1.5 py-2 bg-gradient-to-r from-primary to-accent text-white text-sm font-bold rounded-xl shadow-md hover:shadow-lg transition-all">
                      <Save className="w-3.5 h-3.5" /> Save
                    </button>
                    <button onClick={handleCancel} className="flex items-center justify-center gap-1.5 px-3 py-2 text-sm font-medium rounded-xl hover:bg-muted transition-colors border border-border">
                      <X className="w-3.5 h-3.5" />
                    </button>
                  </div>
                </div>
              ) : (
                <div>
                  <div className="flex items-start justify-between">
                    <div>
                      <h2 className="text-xl font-display font-bold text-foreground">{user?.name}</h2>
                      <p className="text-sm text-muted-foreground mt-0.5 flex items-center gap-1.5">
                        <Mail className="w-3.5 h-3.5" /> {user?.email}
                      </p>
                    </div>
                    <button
                      onClick={() => setIsEditing(true)}
                      className="p-2 text-muted-foreground hover:text-primary bg-muted/50 hover:bg-primary/10 rounded-lg transition-colors"
                      title="Edit profile"
                    >
                      <Edit2 className="w-4 h-4" />
                    </button>
                  </div>

                  <div className="mt-5 pt-5 border-t border-border/50">
                    <div className="flex items-center gap-2 text-sm text-muted-foreground mb-2">
                      <Megaphone className="w-4 h-4 text-primary" />
                      <span className="font-medium">Campaigns</span>
                      <span className="ml-auto font-bold text-foreground">{myCampaigns.length}</span>
                    </div>
                    <div className="mt-3 space-y-1.5">
                      {myCampaigns.length > 0 ? myCampaigns.map(c => (
                        <div key={c.id} className="text-xs px-3 py-1.5 bg-muted/50 rounded-lg text-foreground font-medium truncate border border-border/50">
                          {c.name}
                        </div>
                      )) : (
                        <p className="text-xs text-muted-foreground italic">Not assigned to any campaigns</p>
                      )}
                    </div>
                  </div>
                </div>
              )}
            </div>
          </div>

          {/* Completion Ring */}
          <motion.div
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ delay: 0.15 }}
            className="mt-6 bg-card rounded-2xl border border-border shadow-sm p-6 text-center"
          >
            <h3 className="font-bold font-display text-base mb-4 text-foreground">Task Completion Rate</h3>
            <div className="relative w-32 h-32 mx-auto">
              <svg viewBox="0 0 100 100" className="w-full h-full -rotate-90">
                <circle cx="50" cy="50" r="40" fill="none" stroke="hsl(var(--muted))" strokeWidth="10" />
                <circle
                  cx="50" cy="50" r="40" fill="none"
                  stroke="url(#grad)" strokeWidth="10"
                  strokeLinecap="round"
                  strokeDasharray={`${completionRate * 2.513} 251.3`}
                  className="transition-all duration-1000"
                />
                <defs>
                  <linearGradient id="grad" x1="0%" y1="0%" x2="100%" y2="0%">
                    <stop offset="0%" stopColor="#667eea" />
                    <stop offset="100%" stopColor="#764ba2" />
                  </linearGradient>
                </defs>
              </svg>
              <div className="absolute inset-0 flex items-center justify-center">
                <span className="text-2xl font-display font-bold text-primary">{completionRate}%</span>
              </div>
            </div>
            <p className="text-sm text-muted-foreground mt-3">{completedTasks.length} of {myTasks.length} tasks completed</p>
          </motion.div>
        </motion.div>

        {/* Right column */}
        <div className="lg:col-span-2 space-y-6">
          {/* Stats */}
          <div className="grid grid-cols-2 sm:grid-cols-4 gap-4">
            {stats.map((s, i) => (
              <motion.div
                key={i}
                initial={{ opacity: 0, y: 20 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ delay: i * 0.08 }}
                className="bg-card rounded-2xl border border-border shadow-sm p-5 hover:shadow-md transition-shadow"
              >
                <div className={cn("p-2.5 rounded-xl w-fit mb-3", s.bg)}>
                  <s.icon className={cn("w-5 h-5", s.color)} />
                </div>
                <p className="text-2xl font-display font-bold text-foreground">{s.value}</p>
                <p className="text-xs text-muted-foreground font-medium mt-0.5">{s.title}</p>
              </motion.div>
            ))}
          </div>

          {/* My Tasks */}
          <motion.div
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ delay: 0.25 }}
            className="bg-card rounded-2xl border border-border shadow-sm overflow-hidden"
          >
            <div className="px-6 py-4 border-b border-border/50 bg-muted/20 flex items-center gap-2">
              <ListTodo className="w-5 h-5 text-primary" />
              <h3 className="font-bold font-display text-lg">My Tasks</h3>
              <span className="ml-auto text-xs text-muted-foreground bg-muted px-2 py-1 rounded-full font-bold">{myTasks.length}</span>
            </div>
            {myTasks.length === 0 ? (
              <div className="p-10 text-center text-muted-foreground">
                <UserCircle2 className="w-10 h-10 mx-auto mb-3 opacity-20" />
                <p className="text-sm">No tasks assigned to you yet.</p>
              </div>
            ) : (
              <div className="divide-y divide-border/50 max-h-80 overflow-y-auto custom-scrollbar">
                {myTasks.map(task => (
                  <div key={task.id} className="px-6 py-4 flex items-center gap-4 hover:bg-muted/20 transition-colors">
                    <div className="flex-1 min-w-0">
                      <div className="flex items-center gap-2 mb-1 flex-wrap">
                        <p className={cn("font-semibold text-sm", task.status === 'done' ? 'line-through text-muted-foreground' : 'text-foreground')}>{task.title}</p>
                        {new Date(task.deadline) < new Date() && task.status !== 'done' && (
                          <span className="text-[10px] font-bold px-1.5 py-0.5 rounded bg-destructive/10 text-destructive border border-destructive/20">OVERDUE</span>
                        )}
                      </div>
                      <p className="text-xs text-muted-foreground">Due {format(new Date(task.deadline), 'MMM d, yyyy')}</p>
                    </div>
                    <div className="flex items-center gap-2 shrink-0">
                      <span className={cn("text-[10px] font-bold uppercase px-2 py-1 rounded border", getPriorityColor(task.priority))}>{task.priority}</span>
                      <span className={cn("text-[10px] font-bold uppercase px-2 py-1 rounded", getStatusColor(task.status))}>
                        {task.status === 'inprogress' ? 'In Progress' : task.status}
                      </span>
                    </div>
                  </div>
                ))}
              </div>
            )}
          </motion.div>

          {/* Recent Activity */}
          <motion.div
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ delay: 0.35 }}
            className="bg-card rounded-2xl border border-border shadow-sm overflow-hidden"
          >
            <div className="px-6 py-4 border-b border-border/50 bg-muted/20 flex items-center gap-2">
              <Activity className="w-5 h-5 text-accent" />
              <h3 className="font-bold font-display text-lg">Recent Activity</h3>
            </div>
            <div className="p-6">
              <div className="space-y-4 relative before:absolute before:inset-y-0 before:left-[11px] before:w-[2px] before:bg-border/60">
                {activities.slice(0, 5).map((act) => (
                  <div key={act.id} className="relative pl-8">
                    <div className="absolute left-0 top-1.5 w-6 h-6 bg-card border-2 border-primary rounded-full flex items-center justify-center z-10">
                      <div className="w-2 h-2 bg-primary rounded-full" />
                    </div>
                    <p className="text-sm font-medium text-foreground">
                      <span className="capitalize">{act.action}</span>{' '}
                      <span className="font-bold">{act.subject}</span>
                    </p>
                    <p className="text-xs text-muted-foreground mt-0.5">
                      {formatDistanceToNow(new Date(act.time), { addSuffix: true })}
                    </p>
                  </div>
                ))}
                {activities.length === 0 && <p className="text-sm text-muted-foreground">No activity recorded yet.</p>}
              </div>
            </div>
          </motion.div>
        </div>
      </div>
    </Layout>
  );
}
