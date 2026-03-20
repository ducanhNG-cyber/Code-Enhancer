import { useState, useRef, useEffect } from "react";
import { useAuth, useTasks, useCampaigns } from "@/hooks/use-data";
import { Bot, X, Send, Sparkles, ChevronDown } from "lucide-react";
import { cn } from "@/lib/utils";
import { format } from "date-fns";
import { motion, AnimatePresence } from "framer-motion";

interface Message {
  id: string;
  role: 'bot' | 'user';
  text: string;
  time: Date;
}

const SUGGESTIONS = [
  "Give me a summary",
  "What tasks are overdue?",
  "Show my progress",
  "What campaigns am I in?",
];

function generateBotReply(input: string, ctx: {
  name: string;
  myTasks: any[];
  overdue: any[];
  done: any[];
  inProgress: any[];
  myCampaigns: any[];
  allTasks: any[];
}): string {
  const q = input.toLowerCase().trim();
  const { name, myTasks, overdue, done, inProgress, myCampaigns, allTasks } = ctx;
  const completionRate = myTasks.length ? Math.round((done.length / myTasks.length) * 100) : 0;

  if (q.includes('hello') || q.includes('hi') || q.includes('hey')) {
    return `Hey ${name}! 👋 I'm your task assistant. You have **${myTasks.length}** assigned tasks with a **${completionRate}%** completion rate. Ask me anything!`;
  }

  if (q.includes('summary') || q.includes('overview') || q.includes('report') || q.includes('tóm tắt') || q.includes('thống kê')) {
    const overdueNote = overdue.length > 0 ? `\n⚠️ **${overdue.length}** task${overdue.length > 1 ? 's are' : ' is'} overdue — these need your attention!` : '\n✅ No overdue tasks — great job!';
    return `📊 **Your Work Summary**

Assigned to you: **${myTasks.length}** tasks
✅ Completed: **${done.length}**
🔄 In Progress: **${inProgress.length}**
📋 To Do: **${myTasks.filter(t => t.status === 'todo').length}**
🔍 In Review: **${myTasks.filter(t => t.status === 'review').length}**

Completion rate: **${completionRate}%**${overdueNote}

Campaigns: **${myCampaigns.length > 0 ? myCampaigns.map(c => c.name).join(', ') : 'None assigned'}**`;
  }

  if (q.includes('overdue') || q.includes('late') || q.includes('trễ') || q.includes('quá hạn')) {
    if (overdue.length === 0) return `✅ Great news, ${name}! You have **no overdue tasks** right now. Keep up the momentum!`;
    const list = overdue.slice(0, 5).map(t => `• **${t.title}** — was due ${format(new Date(t.deadline), 'MMM d')}`).join('\n');
    return `⚠️ You have **${overdue.length}** overdue task${overdue.length > 1 ? 's' : ''}:\n\n${list}${overdue.length > 5 ? `\n…and ${overdue.length - 5} more` : ''}\n\nHead to Tasks to update them.`;
  }

  if (q.includes('complet') || q.includes('done') || q.includes('finish') || q.includes('hoàn thành')) {
    if (done.length === 0) return `You haven't completed any tasks yet, ${name}. Keep going — you've got **${inProgress.length}** in progress!`;
    const list = done.slice(0, 5).map(t => `✅ **${t.title}**`).join('\n');
    return `🎉 You've completed **${done.length}** task${done.length > 1 ? 's' : ''}!\n\n${list}${done.length > 5 ? `\n…and ${done.length - 5} more` : ''}\n\nFantastic work, ${name}!`;
  }

  if (q.includes('progress') || q.includes('in progress') || q.includes('working') || q.includes('đang làm')) {
    if (inProgress.length === 0) return `You have **no tasks in progress** right now. Ready to pick up a new one from your To Do list?`;
    const list = inProgress.slice(0, 5).map(t => `🔄 **${t.title}** — due ${format(new Date(t.deadline), 'MMM d')}`).join('\n');
    return `You're currently working on **${inProgress.length}** task${inProgress.length > 1 ? 's' : ''}:\n\n${list}`;
  }

  if (q.includes('campaign') || q.includes('chiến dịch')) {
    if (myCampaigns.length === 0) return `You're not currently assigned to any campaigns. Talk to your team lead to get added to one!`;
    const list = myCampaigns.map(c => `📣 **${c.name}** — ${c.status}`).join('\n');
    return `You're part of **${myCampaigns.length}** campaign${myCampaigns.length > 1 ? 's' : ''}:\n\n${list}`;
  }

  if (q.includes('priority') || q.includes('urgent') || q.includes('important') || q.includes('ưu tiên')) {
    const high = myTasks.filter(t => t.priority === 'high' && t.status !== 'done');
    if (high.length === 0) return `No high-priority tasks pending right now. Smooth sailing! 🚀`;
    const list = high.slice(0, 5).map(t => `🔴 **${t.title}** — due ${format(new Date(t.deadline), 'MMM d')}`).join('\n');
    return `You have **${high.length}** high-priority task${high.length > 1 ? 's' : ''} still open:\n\n${list}`;
  }

  if (q.includes('help') || q.includes('what can') || q.includes('giúp') || q.includes('hỏi')) {
    return `I can help you with:\n\n📊 **"Summary"** — full work overview\n⚠️ **"Overdue tasks"** — what's past deadline\n✅ **"Completed tasks"** — what you've finished\n🔄 **"In progress"** — what you're working on\n📣 **"Campaigns"** — your campaign memberships\n🔴 **"Priority tasks"** — high-priority items\n\nJust type your question naturally!`;
  }

  if (q.includes('total') || q.includes('all task') || q.includes('tất cả')) {
    return `The team has **${allTasks.length}** tasks in total. Of those, **${myTasks.length}** are assigned to you — that's **${allTasks.length ? Math.round((myTasks.length / allTasks.length) * 100) : 0}%** of the workload.`;
  }

  return `I didn't quite catch that, ${name}. Try asking about:\n• **"Summary"** — your work overview\n• **"Overdue tasks"** — late items\n• **"My progress"** — completion status\n• **"Campaigns"** — your campaigns\n\nOr type **"help"** to see all options.`;
}

function renderText(text: string) {
  const lines = text.split('\n');
  return lines.map((line, i) => {
    const parts = line.split(/\*\*(.*?)\*\*/g);
    return (
      <span key={i}>
        {parts.map((part, j) =>
          j % 2 === 1 ? <strong key={j}>{part}</strong> : <span key={j}>{part}</span>
        )}
        {i < lines.length - 1 && <br />}
      </span>
    );
  });
}

export function TaskBot() {
  const { user } = useAuth();
  const { data: tasks = [] } = useTasks();
  const { data: campaigns = [] } = useCampaigns();
  const [isOpen, setIsOpen] = useState(false);
  const [input, setInput] = useState('');
  const [messages, setMessages] = useState<Message[]>([]);
  const bottomRef = useRef<HTMLDivElement>(null);
  const inputRef = useRef<HTMLInputElement>(null);

  const myTasks = tasks.filter(t => t.assignee === user?.name);
  const overdue = myTasks.filter(t => t.status !== 'done' && new Date(t.deadline) < new Date());
  const done = myTasks.filter(t => t.status === 'done');
  const inProgress = myTasks.filter(t => t.status === 'inprogress');
  const myCampaigns = campaigns.filter(c =>
    c.team && c.team.split(',').map(s => s.trim()).some(m => m.toLowerCase() === user?.name?.toLowerCase())
  );

  const ctx = { name: user?.name || 'there', myTasks, overdue, done, inProgress, myCampaigns, allTasks: tasks };

  useEffect(() => {
    if (isOpen && messages.length === 0) {
      const completionRate = myTasks.length ? Math.round((done.length / myTasks.length) * 100) : 0;
      const overdueWarn = overdue.length > 0 ? ` You have **${overdue.length}** overdue task${overdue.length > 1 ? 's' : ''} that need attention.` : '';
      const greeting = `Hi **${user?.name || 'there'}**! 👋 I'm your personal task assistant.\n\nHere's a quick snapshot: you have **${myTasks.length}** assigned tasks with a **${completionRate}%** completion rate.${overdueWarn}\n\nWhat would you like to know?`;
      setMessages([{ id: '1', role: 'bot', text: greeting, time: new Date() }]);
    }
  }, [isOpen]);

  useEffect(() => {
    bottomRef.current?.scrollIntoView({ behavior: 'smooth' });
  }, [messages]);

  useEffect(() => {
    if (isOpen) setTimeout(() => inputRef.current?.focus(), 300);
  }, [isOpen]);

  const sendMessage = (text?: string) => {
    const msg = (text || input).trim();
    if (!msg) return;
    setInput('');

    const userMsg: Message = { id: Date.now().toString(), role: 'user', text: msg, time: new Date() };
    setMessages(prev => [...prev, userMsg]);

    setTimeout(() => {
      const reply = generateBotReply(msg, ctx);
      setMessages(prev => [...prev, { id: (Date.now() + 1).toString(), role: 'bot', text: reply, time: new Date() }]);
    }, 400);
  };

  return (
    <>
      {/* FAB */}
      <AnimatePresence>
        {!isOpen && (
          <motion.button
            initial={{ scale: 0, opacity: 0 }}
            animate={{ scale: 1, opacity: 1 }}
            exit={{ scale: 0, opacity: 0 }}
            onClick={() => setIsOpen(true)}
            className="fixed bottom-6 right-6 z-50 w-14 h-14 bg-gradient-to-br from-primary to-accent text-white rounded-2xl shadow-2xl shadow-primary/40 flex items-center justify-center hover:scale-110 transition-transform group"
            title="Task Assistant"
          >
            <Bot className="w-6 h-6" />
            <span className="absolute -top-1 -right-1 w-4 h-4 bg-emerald-400 rounded-full border-2 border-card animate-pulse" />
          </motion.button>
        )}
      </AnimatePresence>

      {/* Chat Panel */}
      <AnimatePresence>
        {isOpen && (
          <motion.div
            initial={{ opacity: 0, y: 30, scale: 0.95 }}
            animate={{ opacity: 1, y: 0, scale: 1 }}
            exit={{ opacity: 0, y: 30, scale: 0.95 }}
            transition={{ type: 'spring', stiffness: 300, damping: 25 }}
            className="fixed bottom-6 right-6 z-50 w-[360px] max-h-[560px] bg-card border border-border rounded-2xl shadow-2xl flex flex-col overflow-hidden"
          >
            {/* Header */}
            <div className="bg-gradient-to-r from-primary to-accent px-5 py-4 flex items-center gap-3">
              <div className="w-9 h-9 bg-white/20 rounded-xl flex items-center justify-center backdrop-blur-md">
                <Bot className="w-5 h-5 text-white" />
              </div>
              <div className="flex-1 min-w-0">
                <h3 className="font-bold text-white text-sm">Task Assistant</h3>
                <p className="text-white/70 text-xs flex items-center gap-1">
                  <span className="w-1.5 h-1.5 bg-emerald-400 rounded-full inline-block animate-pulse" />
                  Online · Demo AI
                </p>
              </div>
              <button onClick={() => setIsOpen(false)} className="p-1.5 text-white/70 hover:text-white hover:bg-white/10 rounded-lg transition-colors">
                <ChevronDown className="w-5 h-5" />
              </button>
            </div>

            {/* Messages */}
            <div className="flex-1 overflow-y-auto p-4 space-y-3 custom-scrollbar" style={{ maxHeight: 360 }}>
              {messages.map(msg => (
                <div key={msg.id} className={cn("flex gap-2.5", msg.role === 'user' ? 'justify-end' : 'justify-start')}>
                  {msg.role === 'bot' && (
                    <div className="w-7 h-7 shrink-0 bg-gradient-to-br from-primary to-accent rounded-lg flex items-center justify-center mt-0.5">
                      <Sparkles className="w-3.5 h-3.5 text-white" />
                    </div>
                  )}
                  <div className={cn(
                    "max-w-[82%] px-3.5 py-2.5 rounded-2xl text-sm leading-relaxed",
                    msg.role === 'bot'
                      ? 'bg-muted/60 text-foreground rounded-tl-sm border border-border/50'
                      : 'bg-gradient-to-br from-primary to-accent text-white rounded-tr-sm shadow-md shadow-primary/20'
                  )}>
                    {renderText(msg.text)}
                    <p className={cn("text-[10px] mt-1.5 opacity-60", msg.role === 'user' ? 'text-right text-white' : 'text-muted-foreground')}>
                      {format(msg.time, 'HH:mm')}
                    </p>
                  </div>
                </div>
              ))}
              <div ref={bottomRef} />
            </div>

            {/* Suggestions */}
            {messages.length <= 1 && (
              <div className="px-4 pb-2 flex gap-2 overflow-x-auto custom-scrollbar">
                {SUGGESTIONS.map(s => (
                  <button
                    key={s}
                    onClick={() => sendMessage(s)}
                    className="text-xs whitespace-nowrap px-3 py-1.5 bg-primary/10 text-primary hover:bg-primary hover:text-white border border-primary/20 rounded-full transition-all font-medium"
                  >
                    {s}
                  </button>
                ))}
              </div>
            )}

            {/* Input */}
            <div className="p-3 border-t border-border/50 bg-muted/10 flex gap-2">
              <input
                ref={inputRef}
                value={input}
                onChange={e => setInput(e.target.value)}
                onKeyDown={e => e.key === 'Enter' && sendMessage()}
                placeholder="Ask about your tasks..."
                className="flex-1 px-4 py-2.5 text-sm rounded-xl bg-background border border-border focus:border-primary focus:ring-2 focus:ring-primary/20 outline-none transition-all"
              />
              <button
                onClick={() => sendMessage()}
                disabled={!input.trim()}
                className="w-10 h-10 shrink-0 bg-gradient-to-br from-primary to-accent text-white rounded-xl flex items-center justify-center shadow-md hover:shadow-lg hover:scale-105 transition-all disabled:opacity-40 disabled:scale-100 disabled:shadow-none"
              >
                <Send className="w-4 h-4" />
              </button>
            </div>
          </motion.div>
        )}
      </AnimatePresence>
    </>
  );
}
