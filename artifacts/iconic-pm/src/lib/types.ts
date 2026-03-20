export interface User {
  id: string;
  name: string;
  email: string;
}

export interface Task {
  id: string;
  title: string;
  description: string;
  assignee: string;
  priority: 'low' | 'medium' | 'high';
  status: 'todo' | 'inprogress' | 'review' | 'done';
  deadline: string;
  campaignId: string | null;
  createdAt: string;
  progress: number;
  tags: string[];
}

export interface Campaign {
  id: string;
  name: string;
  description: string;
  status: 'planning' | 'active' | 'completed' | 'cancelled';
  team: string; // comma separated
  progress: number;
  createdAt: string;
}

export interface Content {
  id: string;
  title: string;
  platform: 'facebook' | 'instagram' | 'twitter' | 'linkedin' | 'tiktok' | 'youtube';
  date: string;
  description: string;
}

export interface Document {
  id: string;
  title: string;
  category: 'guidelines' | 'assets' | 'templates' | 'all';
  type: string;
  date: string;
  content: string; // mock file name or content
}

export interface Activity {
  id: string;
  action: string;
  subject: string;
  time: string;
}
