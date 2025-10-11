// Database model interfaces and types

export interface User {
  id: number;
  username: string;
  password_hash: string;
  approved: boolean;
  is_admin: boolean;
  created_at: Date;
  updated_at: Date;
}

export interface UserCreate {
  username: string;
  password_hash: string;
  approved?: boolean;
  is_admin?: boolean;
}

export interface UserUpdate {
  approved?: boolean;
  is_admin?: boolean;
}

export interface Mood {
  id: number;
  user_id: number;
  mood_value: number;
  note?: string;
  created_at: Date;
}

export interface MoodCreate {
  user_id: number;
  mood_value: number;
  note?: string;
}

export interface Steps {
  id: number;
  user_id: number;
  steps: number;
  date: string; // YYYY-MM-DD format
  created_at: Date;
}

export interface StepsCreate {
  user_id: number;
  steps: number;
  date: string;
}

export interface Exercise {
  id: number;
  user_id: number;
  type: string;
  duration: number; // in minutes
  note?: string;
  created_at: Date;
}

export interface ExerciseCreate {
  user_id: number;
  type: string;
  duration: number;
  note?: string;
}

export interface Habit {
  id: number;
  user_id: number;
  habit_name: string;
  status: 'completed' | 'missed';
  streak_count: number;
  created_at: Date;
}

export interface HabitCreate {
  user_id: number;
  habit_name: string;
  status: 'completed' | 'missed';
  streak_count?: number;
}

export interface Task {
  id: number;
  user_id: number;
  title: string;
  difficulty: 'easy' | 'medium' | 'hard';
  status: 'completed' | 'pending';
  note?: string;
  grade?: number;
  created_at: Date;
  updated_at: Date;
}

export interface TaskCreate {
  user_id: number;
  title: string;
  difficulty: 'easy' | 'medium' | 'hard';
  status?: 'completed' | 'pending';
  note?: string;
  grade?: number;
}

export interface TaskUpdate {
  title?: string;
  difficulty?: 'easy' | 'medium' | 'hard';
  status?: 'completed' | 'pending';
  note?: string;
  grade?: number;
}

// Dashboard data interfaces
export interface DashboardData {
  todayMood?: Mood;
  todaySteps?: Steps;
  recentExercises: Exercise[];
  todayHabits: Habit[];
  pendingTasks: Task[];
  completedTasks: Task[];
  habitStreaks: { [habitName: string]: number };
}

// API response interfaces
export interface ApiResponse<T = unknown> {
  success: boolean;
  data?: T;
  error?: string;
  message?: string;
}

export interface LoginResponse {
  success: boolean;
  token?: string;
  user?: Omit<User, 'password_hash'>;
  error?: string;
}

export interface RegisterResponse {
  success: boolean;
  message?: string;
  error?: string;
}
