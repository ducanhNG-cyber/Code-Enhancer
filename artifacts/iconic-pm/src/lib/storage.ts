import { v4 as uuidv4 } from 'uuid';
import { Task, Campaign, Content, Document, Activity, User } from './types';

// Mock Data Generators
const generateMockData = () => {
  const campaigns: Campaign[] = [
    {
      id: uuidv4(),
      name: 'Q1 Launch Mastery',
      description: 'Major product update launch across all channels',
      status: 'active',
      team: 'John Doe, Sarah Smith',
      progress: 45,
      createdAt: new Date().toISOString()
    },
    {
      id: uuidv4(),
      name: 'Social Engagement Drive',
      description: 'Boost engagement metrics across IG and LinkedIn',
      status: 'planning',
      team: 'Mike Brown',
      progress: 10,
      createdAt: new Date().toISOString()
    }
  ];

  const tasks: Task[] = [
    {
      id: uuidv4(),
      title: 'Design Hero Section',
      description: 'Create high-converting hero for landing page',
      assignee: 'John Doe',
      priority: 'high',
      status: 'todo',
      deadline: new Date(Date.now() + 86400000 * 3).toISOString(),
      campaignId: campaigns[0].id,
      createdAt: new Date().toISOString(),
      progress: 0,
      tags: ['design', 'ui']
    },
    {
      id: uuidv4(),
      title: 'Write Announcement Blog',
      description: 'Draft the main announcement post',
      assignee: 'Sarah Smith',
      priority: 'medium',
      status: 'inprogress',
      deadline: new Date(Date.now() + 86400000 * 2).toISOString(),
      campaignId: campaigns[0].id,
      createdAt: new Date().toISOString(),
      progress: 50,
      tags: ['copywriting']
    },
    {
      id: uuidv4(),
      title: 'Review Ad Creatives',
      description: 'Approve final ad variants',
      assignee: 'Mike Brown',
      priority: 'high',
      status: 'review',
      deadline: new Date(Date.now() + 86400000 * 1).toISOString(),
      campaignId: campaigns[1].id,
      createdAt: new Date().toISOString(),
      progress: 90,
      tags: ['ads', 'review']
    }
  ];

  const activities: Activity[] = [
    { id: uuidv4(), action: 'created campaign', subject: 'Q1 Launch Mastery', time: new Date().toISOString() },
    { id: uuidv4(), action: 'assigned task', subject: 'Design Hero Section', time: new Date().toISOString() }
  ];

  const documents: Document[] = [
    {
      id: uuidv4(),
      title: 'Brand Guidelines 2025',
      category: 'guidelines',
      type: 'PDF',
      date: new Date().toISOString(),
      content: 'brand_guidelines_2025.pdf'
    },
    {
      id: uuidv4(),
      title: 'Q1 Ad Assets',
      category: 'assets',
      type: 'ZIP',
      date: new Date().toISOString(),
      content: 'q1_ads_final.zip'
    }
  ];

  const contents: Content[] = [
    {
      id: uuidv4(),
      title: 'Feature Teaser 1',
      platform: 'twitter',
      date: new Date(Date.now() + 86400000 * 2).toISOString(),
      description: 'Teasing the new dashboard features'
    },
    {
      id: uuidv4(),
      title: 'Behind the Scenes',
      platform: 'instagram',
      date: new Date(Date.now() + 86400000 * 4).toISOString(),
      description: 'Team working on the launch'
    }
  ];

  return { campaigns, tasks, activities, documents, contents };
};

// Generic Storage Helper
export const storage = {
  get: <T>(key: string, defaultValue: T): T => {
    try {
      const item = localStorage.getItem(key);
      return item ? JSON.parse(item) : defaultValue;
    } catch {
      return defaultValue;
    }
  },
  set: <T>(key: string, value: T): void => {
    localStorage.setItem(key, JSON.stringify(value));
  }
};

// Initialization
export const initStorage = () => {
  const isInitialized = storage.get<boolean>('iconic_initialized', false);
  if (!isInitialized) {
    const mockData = generateMockData();
    storage.set('tasks', mockData.tasks);
    storage.set('campaigns', mockData.campaigns);
    storage.set('activities', mockData.activities);
    storage.set('documents', mockData.documents);
    storage.set('contents', mockData.contents);
    storage.set('iconic_initialized', true);
  }
};
