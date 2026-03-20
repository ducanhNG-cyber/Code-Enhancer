import { Layout } from "@/components/layout/Layout";
import { useCampaigns, useCreateCampaign, useUpdateCampaign, useDeleteCampaign, useTasks } from "@/hooks/use-data";
import { Campaign } from "@/lib/types";
import { Plus, Edit2, Users, CheckCircle2, Trash2 } from "lucide-react";
import { useState } from "react";
import { Modal } from "@/components/ui/Modal";
import { cn } from "@/lib/utils";

export default function Campaigns() {
  const { data: campaigns = [] } = useCampaigns();
  const { data: tasks = [] } = useTasks();
  const createCampaign = useCreateCampaign();
  const updateCampaign = useUpdateCampaign();
  const deleteCampaign = useDeleteCampaign();

  const [isModalOpen, setIsModalOpen] = useState(false);
  const [editingCamp, setEditingCamp] = useState<Campaign | null>(null);
  const [formData, setFormData] = useState<Partial<Campaign>>({
    name: '', description: '', status: 'planning', team: ''
  });

  const openModal = (camp?: Campaign) => {
    if (camp) {
      setEditingCamp(camp);
      setFormData(camp);
    } else {
      setEditingCamp(null);
      setFormData({ name: '', description: '', status: 'planning', team: '' });
    }
    setIsModalOpen(true);
  };

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (editingCamp) {
      updateCampaign.mutate({ ...editingCamp, ...formData } as Campaign, { onSuccess: () => setIsModalOpen(false) });
    } else {
      createCampaign.mutate(formData as any, { onSuccess: () => setIsModalOpen(false) });
    }
  };

  const handleDelete = (camp: Campaign, e: React.MouseEvent) => {
    e.stopPropagation();
    if (window.confirm(`Delete campaign "${camp.name}"? This cannot be undone.`)) {
      deleteCampaign.mutate(camp.id);
    }
  };

  const getStatusColor = (s: string) => {
    if (s === 'active') return 'text-emerald-600 bg-emerald-500/10 border-emerald-500/20';
    if (s === 'planning') return 'text-blue-600 bg-blue-500/10 border-blue-500/20';
    if (s === 'completed') return 'text-slate-600 bg-slate-500/10 border-slate-500/20 dark:text-slate-300';
    return 'text-red-600 bg-red-500/10 border-red-500/20';
  };

  return (
    <Layout>
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 mb-8">
        <div>
          <h1 className="text-3xl font-display font-bold text-foreground">Campaigns</h1>
          <p className="text-muted-foreground mt-1">Manage marketing initiatives and track overarching goals.</p>
        </div>
        <button 
          onClick={() => openModal()}
          className="flex items-center gap-2 px-5 py-2.5 bg-gradient-to-r from-primary to-accent text-white rounded-xl font-bold shadow-lg shadow-primary/20 hover:shadow-xl hover:-translate-y-0.5 transition-all"
        >
          <Plus className="w-4 h-4" /> New Campaign
        </button>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-2 xl:grid-cols-3 gap-6">
        {campaigns.map(camp => {
          const campTasks = tasks.filter(t => t.campaignId === camp.id);
          const completed = campTasks.filter(t => t.status === 'done').length;
          const progress = campTasks.length ? Math.round((completed / campTasks.length) * 100) : 0;
          const teamMembers = camp.team ? camp.team.split(',').map(s => s.trim()) : [];

          return (
            <div key={camp.id} className="bg-card rounded-2xl border border-border shadow-sm hover:shadow-xl hover:border-primary/30 transition-all group overflow-hidden flex flex-col">
              <div className="p-6 border-b border-border/50">
                <div className="flex justify-between items-start mb-4">
                  <div className={cn("text-xs font-bold uppercase tracking-wider px-2.5 py-1 rounded-full border", getStatusColor(camp.status))}>
                    {camp.status}
                  </div>
                  <div className="flex gap-1 opacity-0 group-hover:opacity-100 transition-opacity">
                    <button 
                      onClick={() => openModal(camp)} 
                      className="p-2 text-muted-foreground hover:text-primary bg-muted/50 hover:bg-primary/10 rounded-lg transition-colors"
                      title="Edit campaign"
                    >
                      <Edit2 className="w-4 h-4" />
                    </button>
                    <button 
                      onClick={(e) => handleDelete(camp, e)} 
                      className="p-2 text-muted-foreground hover:text-destructive bg-muted/50 hover:bg-destructive/10 rounded-lg transition-colors"
                      title="Delete campaign"
                    >
                      <Trash2 className="w-4 h-4" />
                    </button>
                  </div>
                </div>
                <h3 className="text-xl font-display font-bold mb-2 text-foreground">{camp.name}</h3>
                <p className="text-sm text-muted-foreground line-clamp-2 min-h-[40px]">{camp.description || 'No description provided.'}</p>
              </div>
              
              <div className="p-6 bg-muted/10 flex-1 flex flex-col justify-end">
                <div className="mb-6">
                  <div className="flex justify-between text-sm mb-2 font-medium">
                    <span className="text-foreground flex items-center gap-1.5"><CheckCircle2 className="w-4 h-4 text-emerald-500"/> Progress</span>
                    <span className="text-primary font-bold">{progress}%</span>
                  </div>
                  <div className="h-2.5 w-full bg-muted rounded-full overflow-hidden border border-border/50 shadow-inner">
                    <div 
                      className="h-full bg-gradient-to-r from-primary to-accent transition-all duration-1000 ease-out" 
                      style={{ width: `${progress}%` }} 
                    />
                  </div>
                  <p className="text-xs text-muted-foreground mt-2 text-right">{completed} / {campTasks.length} tasks completed</p>
                </div>

                <div className="flex items-center gap-3 pt-4 border-t border-border/50">
                  <Users className="w-4 h-4 text-muted-foreground" />
                  <div className="flex -space-x-2">
                    {teamMembers.length > 0 ? teamMembers.map((member, i) => (
                      <div key={i} className="w-8 h-8 rounded-full bg-gradient-to-br from-indigo-500 to-purple-500 border-2 border-card flex items-center justify-center text-white text-xs font-bold" title={member}>
                        {member.charAt(0).toUpperCase()}
                      </div>
                    )) : <span className="text-xs text-muted-foreground ml-2">No team assigned</span>}
                  </div>
                </div>
              </div>
            </div>
          )
        })}
      </div>

      <Modal isOpen={isModalOpen} onClose={() => setIsModalOpen(false)} title={editingCamp ? "Edit Campaign" : "New Campaign"}>
        <form onSubmit={handleSubmit} className="space-y-5">
          <div>
            <label className="block text-sm font-medium mb-1.5">Campaign Name</label>
            <input 
              required type="text" 
              value={formData.name} onChange={e => setFormData({...formData, name: e.target.value})}
              className="w-full px-4 py-2.5 rounded-xl bg-background border border-border focus:border-primary focus:ring-2 focus:ring-primary/20 outline-none transition-all"
              placeholder="E.g., Q2 Marketing Push"
            />
          </div>
          <div>
            <label className="block text-sm font-medium mb-1.5">Description</label>
            <textarea 
              rows={3}
              value={formData.description} onChange={e => setFormData({...formData, description: e.target.value})}
              className="w-full px-4 py-2.5 rounded-xl bg-background border border-border focus:border-primary focus:ring-2 focus:ring-primary/20 outline-none transition-all custom-scrollbar"
              placeholder="Campaign goals and details..."
            />
          </div>
          <div className="grid grid-cols-2 gap-4">
            <div>
              <label className="block text-sm font-medium mb-1.5">Status</label>
              <select 
                value={formData.status} onChange={e => setFormData({...formData, status: e.target.value as any})}
                className="w-full px-4 py-2.5 rounded-xl bg-background border border-border focus:border-primary focus:ring-2 focus:ring-primary/20 outline-none transition-all"
              >
                <option value="planning">Planning</option>
                <option value="active">Active</option>
                <option value="completed">Completed</option>
                <option value="cancelled">Cancelled</option>
              </select>
            </div>
            <div>
              <label className="block text-sm font-medium mb-1.5">Team Members</label>
              <input 
                type="text" 
                value={formData.team} onChange={e => setFormData({...formData, team: e.target.value})}
                className="w-full px-4 py-2.5 rounded-xl bg-background border border-border focus:border-primary focus:ring-2 focus:ring-primary/20 outline-none transition-all"
                placeholder="Comma separated names"
              />
            </div>
          </div>
          <div className="pt-4 flex justify-between gap-3 border-t border-border/50">
            <div>
              {editingCamp && (
                <button 
                  type="button" 
                  onClick={(e) => { setIsModalOpen(false); handleDelete(editingCamp, e as any); }}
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
                {editingCamp ? 'Save Changes' : 'Create Campaign'}
              </button>
            </div>
          </div>
        </form>
      </Modal>
    </Layout>
  );
}
