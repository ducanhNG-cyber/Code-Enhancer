import { Layout } from "@/components/layout/Layout";
import { useContents, useCreateContent, useUpdateContent, useDeleteContent } from "@/hooks/use-data";
import { Plus, ChevronLeft, ChevronRight, Calendar as CalIcon, Trash2 } from "lucide-react";
import { useState } from "react";
import { Modal } from "@/components/ui/Modal";
import { format, addMonths, subMonths, startOfMonth, endOfMonth, startOfWeek, endOfWeek, eachDayOfInterval, isSameMonth, isSameDay } from "date-fns";
import { cn } from "@/lib/utils";
import { Content } from "@/lib/types";

export default function ContentScheduler() {
  const { data: contents = [] } = useContents();
  const createContent = useCreateContent();
  const updateContent = useUpdateContent();
  const deleteContent = useDeleteContent();

  const [currentDate, setCurrentDate] = useState(new Date());
  const [isModalOpen, setIsModalOpen] = useState(false);
  const [editingContent, setEditingContent] = useState<Content | null>(null);
  
  const [formData, setFormData] = useState<Partial<Content>>({
    title: '', platform: 'instagram', date: '', description: ''
  });

  // Calendar logic
  const monthStart = startOfMonth(currentDate);
  const monthEnd = endOfMonth(monthStart);
  const startDate = startOfWeek(monthStart);
  const endDate = endOfWeek(monthEnd);
  
  const calendarDays = eachDayOfInterval({ start: startDate, end: endDate });

  const nextMonth = () => setCurrentDate(addMonths(currentDate, 1));
  const prevMonth = () => setCurrentDate(subMonths(currentDate, 1));

  const openCreateModal = (day: Date) => {
    setEditingContent(null);
    setFormData({ title: '', platform: 'instagram', date: format(day, "yyyy-MM-dd'T'10:00"), description: '' });
    setIsModalOpen(true);
  };

  const openEditModal = (content: Content, e: React.MouseEvent) => {
    e.stopPropagation();
    setEditingContent(content);
    setFormData(content);
    setIsModalOpen(true);
  };

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (editingContent) {
      updateContent.mutate({ ...editingContent, ...formData } as Content, { onSuccess: () => setIsModalOpen(false) });
    } else {
      createContent.mutate(formData as any, { onSuccess: () => setIsModalOpen(false) });
    }
  };

  const handleDelete = () => {
    if (!editingContent) return;
    if (window.confirm(`Delete "${editingContent.title}"? This cannot be undone.`)) {
      deleteContent.mutate(editingContent.id, { onSuccess: () => setIsModalOpen(false) });
    }
  };

  const getPlatformColor = (platform: string) => {
    const colors: Record<string, string> = {
      facebook: 'bg-blue-500 text-white border-blue-600',
      twitter: 'bg-sky-400 text-white border-sky-500',
      instagram: 'bg-pink-500 text-white border-pink-600',
      linkedin: 'bg-blue-700 text-white border-blue-800',
      tiktok: 'bg-black text-white border-gray-800 dark:bg-white dark:text-black',
      youtube: 'bg-red-500 text-white border-red-600'
    };
    return colors[platform] || 'bg-primary text-white';
  };

  return (
    <Layout>
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 mb-8">
        <div>
          <h1 className="text-3xl font-display font-bold text-foreground">Content Scheduler</h1>
          <p className="text-muted-foreground mt-1">Plan and organize your social media strategy.</p>
        </div>
        <button 
          onClick={() => openCreateModal(new Date())}
          className="flex items-center gap-2 px-5 py-2.5 bg-gradient-to-r from-primary to-accent text-white rounded-xl font-bold shadow-lg shadow-primary/20 hover:shadow-xl hover:-translate-y-0.5 transition-all"
        >
          <Plus className="w-4 h-4" /> Schedule Post
        </button>
      </div>

      <div className="bg-card rounded-2xl border border-border shadow-sm overflow-hidden flex flex-col h-[calc(100vh-200px)] min-h-[600px]">
        {/* Calendar Header */}
        <div className="p-4 sm:p-6 border-b border-border/50 flex justify-between items-center bg-muted/10">
          <div className="flex items-center gap-4">
            <div className="p-3 bg-primary/10 rounded-xl">
              <CalIcon className="w-6 h-6 text-primary" />
            </div>
            <h2 className="text-2xl font-bold font-display">{format(currentDate, 'MMMM yyyy')}</h2>
          </div>
          <div className="flex gap-2">
            <button onClick={prevMonth} className="p-2 border border-border rounded-lg hover:bg-muted transition-colors"><ChevronLeft className="w-5 h-5" /></button>
            <button onClick={nextMonth} className="p-2 border border-border rounded-lg hover:bg-muted transition-colors"><ChevronRight className="w-5 h-5" /></button>
          </div>
        </div>

        {/* Calendar Grid */}
        <div className="flex-1 flex flex-col overflow-hidden">
          <div className="grid grid-cols-7 border-b border-border/50 bg-muted/30">
            {['Sun', 'Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat'].map(day => (
              <div key={day} className="py-3 text-center text-sm font-bold text-muted-foreground uppercase tracking-wider">
                {day}
              </div>
            ))}
          </div>
          
          <div className="flex-1 grid grid-cols-7 grid-rows-5 overflow-hidden bg-border gap-[1px]">
            {calendarDays.map((day, i) => {
              const dayContents = contents.filter(c => c.date.startsWith(format(day, 'yyyy-MM-dd')));
              const isCurrentMonth = isSameMonth(day, monthStart);
              const isToday = isSameDay(day, new Date());

              return (
                <div 
                  key={i} 
                  onClick={() => openCreateModal(day)}
                  className={cn(
                    "bg-card p-2 sm:p-3 overflow-y-auto custom-scrollbar cursor-pointer transition-colors hover:bg-muted/50 group relative",
                    !isCurrentMonth && "opacity-50 bg-muted/20"
                  )}
                >
                  <div className="flex justify-between items-start mb-2">
                    <span className={cn(
                      "w-7 h-7 flex items-center justify-center rounded-full text-sm font-bold",
                      isToday ? "bg-primary text-white shadow-md shadow-primary/30" : "text-foreground group-hover:text-primary transition-colors"
                    )}>
                      {format(day, 'd')}
                    </span>
                    {dayContents.length > 0 && (
                      <span className="text-xs font-bold text-muted-foreground bg-muted px-1.5 py-0.5 rounded-md">
                        {dayContents.length}
                      </span>
                    )}
                  </div>
                  
                  <div className="space-y-1.5">
                    {dayContents.map(content => (
                      <div 
                        key={content.id} 
                        className={cn(
                          "text-xs p-1.5 rounded border truncate shadow-sm cursor-pointer hover:brightness-90 transition-all",
                          getPlatformColor(content.platform)
                        )}
                        title={`${content.title} — click to edit`}
                        onClick={(e) => openEditModal(content, e)}
                      >
                        <span className="font-bold opacity-75 mr-1">{format(new Date(content.date), 'HH:mm')}</span>
                        {content.title}
                      </div>
                    ))}
                  </div>
                </div>
              );
            })}
          </div>
        </div>
      </div>

      <Modal 
        isOpen={isModalOpen} 
        onClose={() => setIsModalOpen(false)} 
        title={editingContent ? "Edit Scheduled Post" : "Schedule Content"}
      >
        <form onSubmit={handleSubmit} className="space-y-5">
          <div>
            <label className="block text-sm font-medium mb-1.5">Content Title</label>
            <input 
              required type="text" 
              value={formData.title} onChange={e => setFormData({...formData, title: e.target.value})}
              className="w-full px-4 py-2.5 rounded-xl bg-background border border-border focus:border-primary focus:ring-2 focus:ring-primary/20 outline-none transition-all"
              placeholder="E.g., New Feature Teaser"
            />
          </div>
          <div className="grid grid-cols-2 gap-4">
            <div>
              <label className="block text-sm font-medium mb-1.5">Platform</label>
              <select 
                value={formData.platform} onChange={e => setFormData({...formData, platform: e.target.value as any})}
                className="w-full px-4 py-2.5 rounded-xl bg-background border border-border focus:border-primary focus:ring-2 focus:ring-primary/20 outline-none transition-all"
              >
                <option value="facebook">Facebook</option>
                <option value="instagram">Instagram</option>
                <option value="twitter">Twitter</option>
                <option value="linkedin">LinkedIn</option>
                <option value="tiktok">TikTok</option>
                <option value="youtube">YouTube</option>
              </select>
            </div>
            <div>
              <label className="block text-sm font-medium mb-1.5">Date & Time</label>
              <input 
                required type="datetime-local" 
                value={formData.date} 
                onChange={e => setFormData({...formData, date: e.target.value})}
                className="w-full px-4 py-2.5 rounded-xl bg-background border border-border focus:border-primary focus:ring-2 focus:ring-primary/20 outline-none transition-all"
              />
            </div>
          </div>
          <div>
            <label className="block text-sm font-medium mb-1.5">Caption / Description</label>
            <textarea 
              rows={4}
              value={formData.description} onChange={e => setFormData({...formData, description: e.target.value})}
              className="w-full px-4 py-2.5 rounded-xl bg-background border border-border focus:border-primary focus:ring-2 focus:ring-primary/20 outline-none transition-all custom-scrollbar"
              placeholder="Write your post caption here..."
            />
          </div>
          <div className="pt-4 flex justify-between gap-3 border-t border-border/50">
            <div className="flex gap-2">
              {editingContent && (
                <button 
                  type="button" 
                  onClick={handleDelete}
                  className="flex items-center gap-2 px-4 py-2.5 rounded-xl font-medium text-destructive hover:bg-destructive/10 border border-destructive/20 transition-colors"
                >
                  <Trash2 className="w-4 h-4" /> Delete
                </button>
              )}
            </div>
            <div className="flex gap-2">
              <button type="button" onClick={() => setIsModalOpen(false)} className="px-5 py-2.5 rounded-xl font-medium hover:bg-muted transition-colors">
                Cancel
              </button>
              <button type="submit" className="px-6 py-2.5 rounded-xl bg-gradient-to-r from-primary to-accent text-white font-bold shadow-lg shadow-primary/25 hover:shadow-xl hover:-translate-y-0.5 transition-all">
                {editingContent ? 'Save Changes' : 'Schedule Post'}
              </button>
            </div>
          </div>
        </form>
      </Modal>
    </Layout>
  );
}
