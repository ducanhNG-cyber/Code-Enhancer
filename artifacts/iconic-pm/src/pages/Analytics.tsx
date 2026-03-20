import { Layout } from "@/components/layout/Layout";
import { useState } from "react";
import { BarChart, Bar, XAxis, YAxis, CartesianGrid, Tooltip, ResponsiveContainer, LineChart, Line, PieChart, Pie, Cell, Legend } from 'recharts';
import { Calculator, TrendingUp, DollarSign, MousePointerClick, Eye, Percent } from "lucide-react";
import { motion } from "framer-motion";

const COLORS = ['#667eea', '#764ba2', '#28a745', '#ffc107', '#dc3545'];

export default function Analytics() {
  const [investment, setInvestment] = useState<number>(10000);
  const [revenue, setRevenue] = useState<number>(50000);
  const [cvr, setCvr] = useState<number>(5);

  const profit = revenue - investment;
  const roi = (profit / investment) * 100;
  const breakEven = (investment / revenue) * 100;

  // Mock Chart Data
  const compData = [
    { name: 'Q1 Launch', impressions: 14000, clicks: 800, conversions: 40 },
    { name: 'Summer Promo', impressions: 22000, clicks: 1200, conversions: 80 },
    { name: 'Social Drive', impressions: 9000, clicks: 400, conversions: 20 },
  ];

  const trendData = Array.from({ length: 7 }).map((_, i) => ({
    name: `Day ${i+1}`,
    impressions: Math.floor(Math.random() * 5000) + 5000,
    clicks: Math.floor(Math.random() * 500) + 200,
  }));

  const pieData = [
    { name: 'Social Media', value: 35 },
    { name: 'Email Marketing', value: 25 },
    { name: 'SEO', value: 20 },
    { name: 'Paid Ads', value: 15 },
    { name: 'Content', value: 5 },
  ];

  const metrics = [
    { title: "Total Impressions", value: "124,500", icon: Eye, color: "text-blue-500" },
    { title: "Total Clicks", value: "8,240", icon: MousePointerClick, color: "text-amber-500" },
    { title: "Avg CVR", value: "4.2%", icon: Percent, color: "text-emerald-500" },
    { title: "Avg CPC", value: "$1.45", icon: DollarSign, color: "text-purple-500" },
  ];

  return (
    <Layout>
      <div className="mb-8">
        <h1 className="text-3xl font-display font-bold text-foreground">Analytics</h1>
        <p className="text-muted-foreground mt-1">Deep dive into campaign performance and ROI.</p>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6 mb-8">
        {/* ROI Calculator */}
        <motion.div 
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          className="lg:col-span-1 bg-card rounded-2xl border border-border shadow-sm overflow-hidden"
        >
          <div className="p-5 border-b border-border/50 flex items-center gap-2 bg-muted/20">
            <Calculator className="w-5 h-5 text-primary" />
            <h3 className="font-bold font-display text-lg">ROI Calculator</h3>
          </div>
          <div className="p-5 space-y-4">
            <div>
              <label className="block text-xs font-medium text-muted-foreground mb-1">Investment Cost ($)</label>
              <input type="number" value={investment} onChange={e => setInvestment(Number(e.target.value) || 0)} className="w-full px-3 py-2 rounded-lg bg-background border border-border outline-none focus:border-primary" />
            </div>
            <div>
              <label className="block text-xs font-medium text-muted-foreground mb-1">Expected Revenue ($)</label>
              <input type="number" value={revenue} onChange={e => setRevenue(Number(e.target.value) || 0)} className="w-full px-3 py-2 rounded-lg bg-background border border-border outline-none focus:border-primary" />
            </div>
            <div className="pt-4 border-t border-border/50 grid grid-cols-2 gap-4">
              <div className="bg-primary/5 p-3 rounded-xl border border-primary/10">
                <p className="text-xs text-muted-foreground uppercase font-bold tracking-wider mb-1">ROI</p>
                <p className={`text-xl font-bold font-display ${roi >= 0 ? 'text-emerald-500' : 'text-destructive'}`}>{roi.toFixed(1)}%</p>
              </div>
              <div className="bg-primary/5 p-3 rounded-xl border border-primary/10">
                <p className="text-xs text-muted-foreground uppercase font-bold tracking-wider mb-1">Profit</p>
                <p className="text-xl font-bold font-display text-primary">${profit.toLocaleString()}</p>
              </div>
            </div>
          </div>
        </motion.div>

        {/* Metrics */}
        <motion.div 
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ delay: 0.1 }}
          className="lg:col-span-2 grid grid-cols-2 gap-4"
        >
          {metrics.map((m, i) => (
            <div key={i} className="bg-card rounded-2xl border border-border p-6 flex items-center gap-4 shadow-sm hover:shadow-md transition-shadow">
              <div className={`p-4 rounded-2xl bg-muted/50 border border-border/50 shadow-inner ${m.color}`}>
                <m.icon className="w-8 h-8" />
              </div>
              <div>
                <p className="text-sm font-bold text-muted-foreground uppercase tracking-wider">{m.title}</p>
                <p className="text-3xl font-display font-bold text-foreground mt-1">{m.value}</p>
              </div>
            </div>
          ))}
        </motion.div>
      </div>

      {/* Charts */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        <motion.div 
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ delay: 0.2 }}
          className="bg-card rounded-2xl border border-border shadow-sm p-6"
        >
          <h3 className="font-bold font-display text-lg mb-6 flex items-center gap-2">
            <TrendingUp className="w-5 h-5 text-primary" /> Performance Trends (7 Days)
          </h3>
          <div className="h-[300px] w-full">
            <ResponsiveContainer width="100%" height="100%">
              <LineChart data={trendData}>
                <CartesianGrid strokeDasharray="3 3" vertical={false} stroke="hsl(var(--border))" />
                <XAxis dataKey="name" axisLine={false} tickLine={false} tick={{fill: 'hsl(var(--muted-foreground))', fontSize: 12}} dy={10} />
                <YAxis yAxisId="left" axisLine={false} tickLine={false} tick={{fill: 'hsl(var(--muted-foreground))', fontSize: 12}} />
                <YAxis yAxisId="right" orientation="right" axisLine={false} tickLine={false} tick={{fill: 'hsl(var(--muted-foreground))', fontSize: 12}} />
                <Tooltip 
                  contentStyle={{ backgroundColor: 'hsl(var(--card))', borderRadius: '12px', border: '1px solid hsl(var(--border))', boxShadow: '0 10px 15px -3px rgba(0, 0, 0, 0.1)' }}
                  itemStyle={{ fontWeight: 'bold' }}
                />
                <Line yAxisId="left" type="monotone" dataKey="impressions" stroke="#667eea" strokeWidth={3} dot={{r: 4, strokeWidth: 2}} activeDot={{r: 6}} />
                <Line yAxisId="right" type="monotone" dataKey="clicks" stroke="#764ba2" strokeWidth={3} dot={{r: 4, strokeWidth: 2}} activeDot={{r: 6}} />
              </LineChart>
            </ResponsiveContainer>
          </div>
        </motion.div>

        <motion.div 
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ delay: 0.3 }}
          className="bg-card rounded-2xl border border-border shadow-sm p-6"
        >
          <h3 className="font-bold font-display text-lg mb-6 flex items-center gap-2">
            <DollarSign className="w-5 h-5 text-emerald-500" /> Revenue by Channel
          </h3>
          <div className="h-[300px] w-full flex items-center justify-center">
            <ResponsiveContainer width="100%" height="100%">
              <PieChart>
                <Pie
                  data={pieData}
                  cx="50%"
                  cy="50%"
                  innerRadius={80}
                  outerRadius={110}
                  paddingAngle={5}
                  dataKey="value"
                  stroke="none"
                >
                  {pieData.map((entry, index) => (
                    <Cell key={`cell-${index}`} fill={COLORS[index % COLORS.length]} />
                  ))}
                </Pie>
                <Tooltip contentStyle={{ backgroundColor: 'hsl(var(--card))', borderRadius: '8px', border: 'none', boxShadow: '0 4px 6px -1px rgba(0, 0, 0, 0.1)' }}/>
                <Legend verticalAlign="bottom" height={36} iconType="circle" />
              </PieChart>
            </ResponsiveContainer>
          </div>
        </motion.div>

        <motion.div 
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ delay: 0.4 }}
          className="lg:col-span-2 bg-card rounded-2xl border border-border shadow-sm p-6"
        >
          <h3 className="font-bold font-display text-lg mb-6 flex items-center gap-2">
            <TrendingUp className="w-5 h-5 text-amber-500" /> Campaign Comparison
          </h3>
          <div className="h-[350px] w-full">
            <ResponsiveContainer width="100%" height="100%">
              <BarChart data={compData} margin={{ top: 20, right: 30, left: 20, bottom: 5 }}>
                <CartesianGrid strokeDasharray="3 3" vertical={false} stroke="hsl(var(--border))" />
                <XAxis dataKey="name" axisLine={false} tickLine={false} tick={{fill: 'hsl(var(--muted-foreground))', fontSize: 12}} dy={10} />
                <YAxis yAxisId="left" axisLine={false} tickLine={false} tick={{fill: 'hsl(var(--muted-foreground))', fontSize: 12}} />
                <YAxis yAxisId="right" orientation="right" axisLine={false} tickLine={false} tick={{fill: 'hsl(var(--muted-foreground))', fontSize: 12}} />
                <Tooltip 
                  cursor={{fill: 'hsl(var(--muted)/0.5)'}}
                  contentStyle={{ backgroundColor: 'hsl(var(--card))', borderRadius: '12px', border: '1px solid hsl(var(--border))', boxShadow: '0 10px 15px -3px rgba(0, 0, 0, 0.1)' }}
                />
                <Legend iconType="circle" />
                <Bar yAxisId="left" dataKey="impressions" fill="#667eea" radius={[4, 4, 0, 0]} maxBarSize={50} />
                <Bar yAxisId="right" dataKey="clicks" fill="#28a745" radius={[4, 4, 0, 0]} maxBarSize={50} />
              </BarChart>
            </ResponsiveContainer>
          </div>
        </motion.div>
      </div>
    </Layout>
  );
}
