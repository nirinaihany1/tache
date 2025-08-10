export interface User {
  uid: string;
  email: string;
  displayName: string;
  photoURL: string;
  preferences: {
    theme: 'light' | 'dark';
    defaultView: 'dashboard' | 'list' | 'calendar';
    notifications: boolean;
    language: 'fr' | 'en';
  };
  stats: {
    totalTasks: number;
    completedTasks: number;
    streakDays: number;
  };
  createdAt: Date;
  lastLogin: Date;
}

export interface Task {
  id: string;
  userId: string;
  title: string;
  description: string;
  status: 'todo' | 'in-progress' | 'completed' | 'paused';
  priority: 'low' | 'medium' | 'high' | 'urgent';
  categoryId: string;
  projectId?: string;
  tags: string[];
  dueDate: Date | null;
  createdAt: Date;
  updatedAt: Date;
  completed: boolean;
  attachments: string[];
}

export interface Category {
  id: string;
  userId: string;
  name: string;
  color: string;
  icon: string;
  taskCount: number;
  createdAt: Date;
}

export interface Project {
  id: string;
  userId: string;
  name: string;
  description: string;
  color: string;
  taskCount: number;
  completedCount: number;
  createdAt: Date;
}