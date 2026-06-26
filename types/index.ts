export interface Task {
  id: string;
  title: string;
  course: string;
  dueDate: string;
  priority: 'high' | 'medium' | 'low';
  completed: boolean;
  type: 'assignment' | 'exam' | 'quiz' | 'project' | 'other';
}

export interface Reading {
  id: string;
  title: string;
  course: string;
  pages: string;
  dueDate: string;
  completed: boolean;
  notes: string;
}

export interface Milestone {
  id: string;
  title: string;
  completed: boolean;
}

export interface Project {
  id: string;
  title: string;
  course: string;
  description: string;
  dueDate: string;
  status: 'not-started' | 'in-progress' | 'review' | 'completed';
  milestones: Milestone[];
}

export interface ClassInfo {
  id: string;
  name: string;
  code: string;
  professor: string;
  schedule: string;
  location: string;
  officeHours: string;
  email: string;
  notes: string;
}

export interface LifeItem {
  id: string;
  title: string;
  category: 'health' | 'social' | 'personal' | 'finance' | 'other';
  date: string;
  completed: boolean;
  notes: string;
}

export interface Question {
  id: string;
  question: string;
  course: string;
  answered: boolean;
  answer: string;
  dateAdded: string;
}
