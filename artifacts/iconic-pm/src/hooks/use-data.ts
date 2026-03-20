import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query';
import { storage } from '@/lib/storage';
import { Task, Campaign, Content, Document, Activity, User } from '@/lib/types';
import { v4 as uuidv4 } from 'uuid';

// Users / Auth
export function useAuth() {
  const queryClient = useQueryClient();
  
  const { data: user } = useQuery({
    queryKey: ['currentUser'],
    queryFn: () => storage.get<User | null>('currentUser', null)
  });

  const login = useMutation({
    mutationFn: async (credentials: { email: string; name: string }) => {
      const user: User = { id: uuidv4(), name: credentials.name, email: credentials.email };
      storage.set('currentUser', user);
      logActivity('logged in', user.name);
      return user;
    },
    onSuccess: () => queryClient.invalidateQueries({ queryKey: ['currentUser'] })
  });

  const logout = useMutation({
    mutationFn: async () => {
      storage.set('currentUser', null);
      logActivity('logged out', 'User');
    },
    onSuccess: () => queryClient.invalidateQueries({ queryKey: ['currentUser'] })
  });

  return { user, login, logout };
}

// Activity Logging
export const logActivity = (action: string, subject: string) => {
  const activities = storage.get<Activity[]>('activities', []);
  activities.unshift({ id: uuidv4(), action, subject, time: new Date().toISOString() });
  storage.set('activities', activities.slice(0, 50));
};

export function useActivities() {
  return useQuery({
    queryKey: ['activities'],
    queryFn: () => storage.get<Activity[]>('activities', [])
  });
}

// Tasks
export function useTasks() {
  return useQuery({
    queryKey: ['tasks'],
    queryFn: () => storage.get<Task[]>('tasks', [])
  });
}

export function useCreateTask() {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: async (task: Omit<Task, 'id' | 'createdAt' | 'progress'>) => {
      const tasks = storage.get<Task[]>('tasks', []);
      const newTask: Task = { ...task, id: uuidv4(), createdAt: new Date().toISOString(), progress: 0 };
      storage.set('tasks', [newTask, ...tasks]);
      logActivity('created task', newTask.title);
      return newTask;
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['tasks'] });
      queryClient.invalidateQueries({ queryKey: ['activities'] });
    }
  });
}

export function useUpdateTask() {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: async (task: Task) => {
      const tasks = storage.get<Task[]>('tasks', []);
      const index = tasks.findIndex(t => t.id === task.id);
      if (index !== -1) {
        tasks[index] = task;
        storage.set('tasks', tasks);
        logActivity('updated task', task.title);
      }
      return task;
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['tasks'] });
      queryClient.invalidateQueries({ queryKey: ['activities'] });
    }
  });
}

export function useDeleteTask() {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: async (id: string) => {
      const tasks = storage.get<Task[]>('tasks', []);
      const task = tasks.find(t => t.id === id);
      storage.set('tasks', tasks.filter(t => t.id !== id));
      if (task) logActivity('deleted task', task.title);
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['tasks'] });
      queryClient.invalidateQueries({ queryKey: ['activities'] });
    }
  });
}

// Campaigns
export function useCampaigns() {
  return useQuery({
    queryKey: ['campaigns'],
    queryFn: () => storage.get<Campaign[]>('campaigns', [])
  });
}

export function useCreateCampaign() {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: async (campaign: Omit<Campaign, 'id' | 'createdAt' | 'progress'>) => {
      const campaigns = storage.get<Campaign[]>('campaigns', []);
      const newCampaign: Campaign = { ...campaign, id: uuidv4(), createdAt: new Date().toISOString(), progress: 0 };
      storage.set('campaigns', [newCampaign, ...campaigns]);
      logActivity('created campaign', newCampaign.name);
      return newCampaign;
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['campaigns'] });
      queryClient.invalidateQueries({ queryKey: ['activities'] });
    }
  });
}

export function useUpdateCampaign() {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: async (campaign: Campaign) => {
      const campaigns = storage.get<Campaign[]>('campaigns', []);
      const index = campaigns.findIndex(c => c.id === campaign.id);
      if (index !== -1) {
        campaigns[index] = campaign;
        storage.set('campaigns', campaigns);
        logActivity('updated campaign', campaign.name);
      }
      return campaign;
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['campaigns'] });
      queryClient.invalidateQueries({ queryKey: ['activities'] });
    }
  });
}

export function useDeleteCampaign() {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: async (id: string) => {
      const campaigns = storage.get<Campaign[]>('campaigns', []);
      const campaign = campaigns.find(c => c.id === id);
      storage.set('campaigns', campaigns.filter(c => c.id !== id));
      if (campaign) logActivity('deleted campaign', campaign.name);
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['campaigns'] });
      queryClient.invalidateQueries({ queryKey: ['activities'] });
    }
  });
}

// Documents
export function useDocuments() {
  return useQuery({
    queryKey: ['documents'],
    queryFn: () => storage.get<Document[]>('documents', [])
  });
}

export function useCreateDocument() {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: async (doc: Omit<Document, 'id' | 'date'>) => {
      const docs = storage.get<Document[]>('documents', []);
      const newDoc: Document = { ...doc, id: uuidv4(), date: new Date().toISOString() };
      storage.set('documents', [newDoc, ...docs]);
      logActivity('uploaded document', newDoc.title);
      return newDoc;
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['documents'] });
      queryClient.invalidateQueries({ queryKey: ['activities'] });
    }
  });
}

export function useDeleteDocument() {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: async (id: string) => {
      const docs = storage.get<Document[]>('documents', []);
      const doc = docs.find(d => d.id === id);
      storage.set('documents', docs.filter(d => d.id !== id));
      if (doc) logActivity('deleted document', doc.title);
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['documents'] });
      queryClient.invalidateQueries({ queryKey: ['activities'] });
    }
  });
}

// Content Scheduler
export function useContents() {
  return useQuery({
    queryKey: ['contents'],
    queryFn: () => storage.get<Content[]>('contents', [])
  });
}

export function useCreateContent() {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: async (content: Omit<Content, 'id'>) => {
      const contents = storage.get<Content[]>('contents', []);
      const newContent: Content = { ...content, id: uuidv4() };
      storage.set('contents', [newContent, ...contents]);
      logActivity('scheduled content', newContent.title);
      return newContent;
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['contents'] });
      queryClient.invalidateQueries({ queryKey: ['activities'] });
    }
  });
}

export function useUpdateContent() {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: async (content: Content) => {
      const contents = storage.get<Content[]>('contents', []);
      const index = contents.findIndex(c => c.id === content.id);
      if (index !== -1) {
        contents[index] = content;
        storage.set('contents', contents);
        logActivity('updated content', content.title);
      }
      return content;
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['contents'] });
      queryClient.invalidateQueries({ queryKey: ['activities'] });
    }
  });
}

export function useDeleteContent() {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: async (id: string) => {
      const contents = storage.get<Content[]>('contents', []);
      const content = contents.find(c => c.id === id);
      storage.set('contents', contents.filter(c => c.id !== id));
      if (content) logActivity('deleted content', content.title);
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['contents'] });
      queryClient.invalidateQueries({ queryKey: ['activities'] });
    }
  });
}
