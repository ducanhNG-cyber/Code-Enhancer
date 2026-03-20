import { Layout } from "@/components/layout/Layout";
import { useTasks, useUpdateTask, useCreateTask, useDeleteTask, useCampaigns } from "@/hooks/use-data";
import { Task } from "@/lib/types";
import { DragDropContext, Droppable, Draggable, DropResult } from "@hello-pangea/dnd";
import confetti from "canvas-confetti";
import { Plus, Edit2, Trash2, Calendar, Tag, MessageSquare, Flag } from "lucide-react";
import { useState, useMemo } from "react";
import { Modal } from "@/components/ui/Modal";
import { format } from "date-fns";
import { cn } from "@/lib/utils";

const COLUMNS = [
  { id: 'todo', title: 'To Do', color: 'border-slate-200 dark:border-slate-800' },
  { id: 'inprogress', title: 'In Progress', color: 'border-blue-200 dark:border-blue-900/50' },
  { id: 'review', title: 'Review', color: 'border-amber-200 dark:border-amber-900/50' },
  { id: 'done', title: 'Done', color: 'border-emerald-200 dark:border-emerald-900/50' },
];

export default function Tasks() {
  const { data: tasks = [] } = useTasks();
  const { data: campaigns = [] } = useCampaigns();
  const updateTask = useUpdateTask();
  const createTask = useCreateTask();
  const deleteTask = useDeleteTask();

  const [isModalOpen, setIsModalOpen] = useState(false);
  const [editingTask, setEditingTask] = useState<Task | null>(null);
  const [formData, setFormData] = useState<Partial<Task>>({
    title: '', description: '', assignee: '', priority: 'medium', status: 'todo', deadline: '', campaignId: ''
  });

  const [filterPriority, setFilterPriority] = useState<string>('all');

  const filteredTasks = useMemo(() => {
    if (filterPriority === 'all') return tasks;
    return tasks.filter(t => t.priority === filterPriority);
  }, [tasks, filterPriority]);

  const onDragEnd = (result: DropResult) => {
    if (!result.destination) return;
    const { source, destination, draggableId } = result;
    if (source.droppableId === destination.droppableId) return;

    const task = tasks.find(t => t.id === draggableId);
    if (task) {
      const newStatus = destination.droppableId as Task['status'];
      updateTask.mutate({ ...task, status: newStatus });
      
      if (newStatus === 'done') {
        confetti({
          particleCount: 100,
          spread: 70,
          origin: { y: 0.6 },
          colors: ['#667eea', '#764ba2', '#28a745', '#ffc107']
        });
      }
    }
  };

  const openModal = (task?: Task) => {
    if (task) {
      setEditingTask(task);
      setFormData(task);
    } else {
      setEditingTask(null);
      setFormData({
        title: '', description: '', assignee: '', priority: 'medium', status: 'todo', deadline: format(new Date(), 'yyyy-MM-dd'), campaignId: ''
      });
    }
    setIsModalOpen(true);
  };

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (editingTask) {
      updateTask.mutate({ ...editingTask, ...formData } as Task, { onSuccess: () => setIsModalOpen(false) });
    } else {
      createTask.mutate(formData as any, { onSuccess: () => setIsModalOpen(false) });
    }
  };

  const getPriorityColor = (p: string) => {
    if (p === 'high') return 'text-destructive bg-destructive/10 border-destructive/20';
    if (p === 'medium') return 'text-amber-600 bg-amber-500/10 border-amber-500/20 dark:text-amber-400';
    return 'text-emerald-600 bg-emerald-500/10 border-emerald-500/20 dark:text-emerald-400';
  };

  return (
    <Layout>
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 mb-8">
        <div>
          <h1 className="text-3xl font-display font-bold text-foreground">Task Management</h1>
          <p className="text-muted-foreground mt-1">Organize your workflow and track progress.</p>
        </div>
        <div className="flex items-center gap-3">
          <select 
            className="px-4 py-2.5 rounded-xl bg-card border border-border text-sm font-medium outline-none focus:border-primary focus:ring-2 focus:ring-primary/20"
            value={filterPriority}
            onChange={e => setFilterPriority(e.target.value)}
          >
            <option value="all">All Priorities</option>
            <option value="high">High Priority</option>
            <option value="medium">Medium Priority</option>
            <option value="low">Low Priority</option>
          </select>
          <button 
            onClick={() => openModal()}
            className="flex items-center gap-2 px-5 py-2.5 bg-gradient-to-r from-primary to-accent text-white rounded-xl font-bold shadow-lg shadow-primary/20 hover:shadow-xl hover:-translate-y-0.5 transition-all"
          >
            <Plus className="w-4 h-4" /> New Task
          </button>
        </div>
      </div>

      <div className="overflow-x-auto pb-4 custom-scrollbar">
        <div className="flex gap-6 min-w-[1000px] h-[calc(100vh-220px)]">
          <DragDropContext onDragEnd={onDragEnd}>
            {COLUMNS.map(column => {
              const columnTasks = filteredTasks.filter(t => t.status === column.id);
              return (
                <div key={column.id} className="flex-1 flex flex-col min-w-[300px] max-w-[400px]">
                  <div className={cn("flex items-center justify-between mb-4 pb-4 border-b-2", column.color)}>
                    <h3 className="font-display font-bold text-lg">{column.title}</h3>
                    <span className="bg-muted text-muted-foreground text-xs font-bold px-2.5 py-1 rounded-full">
                      {columnTasks.length}
                    </span>
                  </div>
                  
                  <Droppable droppableId={column.id}>
                    {(provided, snapshot) => (
                      <div 
                        ref={provided.innerRef} 
                        {...provided.droppableProps}
                        className={cn(
                          "flex-1 rounded-2xl transition-colors p-2 -mx-2 overflow-y-auto custom-scrollbar",
                          snapshot.isDraggingOver ? "bg-primary/5 border border-primary/20 border-dashed" : "bg-transparent"
                        )}
                      >
                        {columnTasks.map((task, index) => {
                          const campaign = campaigns.find(c => c.id === task.campaignId);
                          return (
                            <Draggable key={task.id} draggableId={task.id} index={index}>
                              {(provided, snapshot) => (
                                <div
                                  ref={provided.innerRef}
                                  {...provided.draggableProps}
                                  {...provided.dragHandleProps}
                                  className={cn(
                                    "bg-card p-4 rounded-xl border mb-3 group relative cursor-grab active:cursor-grabbing",
                                    snapshot.isDragging ? "shadow-2xl shadow-primary/20 border-primary rotate-2 scale-105 z-50" : "shadow-sm border-border hover:border-primary/50 hover:shadow-md transition-all"
                                  )}
                                >
                                  <div className="flex justify-between items-start mb-2">
                                    <div className={cn("text-[10px] font-bold uppercase tracking-wider px-2 py-0.5 rounded border", getPriorityColor(task.priority))}>
                                      {task.priority}
                                    </div>
                                    <div className="flex gap-1 opacity-0 group-hover:opacity-100 transition-opacity">
                                      <button onClick={() => openModal(task)} className="p-1.5 text-muted-foreground hover:text-primary bg-muted hover:bg-primary/10 rounded-md transition-colors"><Edit2 className="w-3.5 h-3.5" /></button>
                                      <button onClick={() => deleteTask.mutate(task.id)} className="p-1.5 text-muted-foreground hover:text-destructive bg-muted hover:bg-destructive/10 rounded-md transition-colors"><Trash2 className="w-3.5 h-3.5" /></button>
                                    </div>
                                  </div>
                                  
                                  <h4 className="font-bold text-foreground mb-1.5">{task.title}</h4>
                                  
                                  {campaign && (
                                    <div className="flex items-center gap-1.5 text-xs text-muted-foreground mb-3 bg-muted/50 w-fit px-2 py-1 rounded-md border border-border/50">
                                      <Flag className="w-3 h-3 text-primary" />
                                      <span className="truncate max-w-[150px]">{campaign.name}</span>
                                    </div>
                                  )}

                                  <div className="flex items-center justify-between text-xs text-muted-foreground pt-3 border-t border-border/50 mt-2">
                                    <div className="flex items-center gap-1.5">
                                      <Calendar className="w-3.5 h-3.5" />
                                      {format(new Date(task.deadline), 'MMM d')}
                                    </div>
                                    <div className="flex items-center gap-2">
                                      {task.tags?.length > 0 && <Tag className="w-3.5 h-3.5" />}
                                      <div className="w-6 h-6 rounded-full bg-gradient-to-br from-primary to-accent flex items-center justify-center text-white font-bold shadow-inner" title={task.assignee}>
                                        {task.assignee ? task.assignee.charAt(0).toUpperCase() : 'U'}
                                      </div>
                                    </div>
                                  </div>
                                </div>
                              )}
                            </Draggable>
                          )
                        })}
                        {provided.placeholder}
                      </div>
                    )}
                  </Droppable>
                </div>
              );
            })}
          </DragDropContext>
        </div>
      </div>

      <Modal 
        isOpen={isModalOpen} 
        onClose={() => setIsModalOpen(false)} 
        title={editingTask ? "Edit Task" : "Create New Task"}
      >
        <form onSubmit={handleSubmit} className="space-y-5">
          <div>
            <label className="block text-sm font-medium mb-1.5">Task Title</label>
            <input 
              required type="text" 
              value={formData.title} onChange={e => setFormData({...formData, title: e.target.value})}
              className="w-full px-4 py-2.5 rounded-xl bg-background border border-border focus:border-primary focus:ring-2 focus:ring-primary/20 outline-none transition-all"
              placeholder="E.g., Design new landing page"
            />
          </div>
          <div>
            <label className="block text-sm font-medium mb-1.5">Description</label>
            <textarea 
              rows={3}
              value={formData.description} onChange={e => setFormData({...formData, description: e.target.value})}
              className="w-full px-4 py-2.5 rounded-xl bg-background border border-border focus:border-primary focus:ring-2 focus:ring-primary/20 outline-none transition-all custom-scrollbar"
              placeholder="Task details..."
            />
          </div>
          <div className="grid grid-cols-2 gap-4">
            <div>
              <label className="block text-sm font-medium mb-1.5">Assignee</label>
              <input 
                type="text" 
                value={formData.assignee} onChange={e => setFormData({...formData, assignee: e.target.value})}
                className="w-full px-4 py-2.5 rounded-xl bg-background border border-border focus:border-primary focus:ring-2 focus:ring-primary/20 outline-none transition-all"
                placeholder="Name"
              />
            </div>
            <div>
              <label className="block text-sm font-medium mb-1.5">Priority</label>
              <select 
                value={formData.priority} onChange={e => setFormData({...formData, priority: e.target.value as any})}
                className="w-full px-4 py-2.5 rounded-xl bg-background border border-border focus:border-primary focus:ring-2 focus:ring-primary/20 outline-none transition-all"
              >
                <option value="low">Low</option>
                <option value="medium">Medium</option>
                <option value="high">High</option>
              </select>
            </div>
          </div>
          <div className="grid grid-cols-2 gap-4">
            <div>
              <label className="block text-sm font-medium mb-1.5">Deadline</label>
              <input 
                required type="date" 
                value={formData.deadline ? formData.deadline.split('T')[0] : ''} 
                onChange={e => setFormData({...formData, deadline: e.target.value})}
                className="w-full px-4 py-2.5 rounded-xl bg-background border border-border focus:border-primary focus:ring-2 focus:ring-primary/20 outline-none transition-all"
              />
            </div>
            <div>
              <label className="block text-sm font-medium mb-1.5">Campaign (Optional)</label>
              <select 
                value={formData.campaignId || ''} onChange={e => setFormData({...formData, campaignId: e.target.value})}
                className="w-full px-4 py-2.5 rounded-xl bg-background border border-border focus:border-primary focus:ring-2 focus:ring-primary/20 outline-none transition-all"
              >
                <option value="">None</option>
                {campaigns.map(c => (
                  <option key={c.id} value={c.id}>{c.name}</option>
                ))}
              </select>
            </div>
          </div>
          <div className="pt-4 flex justify-end gap-3 border-t border-border/50">
            <button type="button" onClick={() => setIsModalOpen(false)} className="px-5 py-2.5 rounded-xl font-medium hover:bg-muted transition-colors">
              Cancel
            </button>
            <button type="submit" className="px-6 py-2.5 rounded-xl bg-gradient-to-r from-primary to-accent text-white font-bold shadow-lg shadow-primary/25 hover:shadow-xl hover:-translate-y-0.5 transition-all">
              {editingTask ? 'Save Changes' : 'Create Task'}
            </button>
          </div>
        </form>
      </Modal>
    </Layout>
  );
}
