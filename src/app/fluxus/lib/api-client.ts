// Client-side API utility for Fluxus frontend

// For production, use your API server URL
// For development, use the Next.js API routes
const API_BASE_URL = process.env.NODE_ENV === 'production' 
  ? 'https://api.malatom.com/api/fluxus'  // IONOS API subdomain
  : '/api/fluxus';  // Next.js API routes for development

// Helper function to get auth token from cookies
function getAuthToken(): string | null {
  if (typeof document === 'undefined') return null;
  
  const cookies = document.cookie.split(';');
  const tokenCookie = cookies.find(cookie => cookie.trim().startsWith('fluxus-token='));
  
  if (tokenCookie) {
    return tokenCookie.split('=')[1];
  }
  
  return null;
}

// Helper function to make authenticated API requests
async function apiRequest<T>(
  endpoint: string,
  options: RequestInit = {}
): Promise<{ success: boolean; data?: T; error?: string; message?: string }> {
  const token = getAuthToken();
  
  const headers: Record<string, string> = {
    'Content-Type': 'application/json',
  };

  // Add any existing headers from options
  if (options.headers) {
    Object.entries(options.headers).forEach(([key, value]) => {
      if (typeof value === 'string') {
        headers[key] = value;
      }
    });
  }

  if (token) {
    headers['Authorization'] = `Bearer ${token}`;
  }

  try {
    const response = await fetch(`${API_BASE_URL}${endpoint}`, {
      ...options,
      headers,
    });

    const data = await response.json();

    if (!response.ok) {
      return {
        success: false,
        error: data.error || `HTTP ${response.status}`,
      };
    }

    return data;
  } catch (error) {
    console.error('API request error:', error);
    return {
      success: false,
      error: 'Network error or server unavailable',
    };
  }
}

// Authentication API
export const authAPI = {
  async register(username: string, password: string) {
    return apiRequest('/auth/register', {
      method: 'POST',
      body: JSON.stringify({ username, password }),
    });
  },

  async login(username: string, password: string) {
    return apiRequest('/auth/login', {
      method: 'POST',
      body: JSON.stringify({ username, password }),
    });
  },

  async logout() {
    return apiRequest('/auth/logout', {
      method: 'POST',
    });
  },

  async verify() {
    return apiRequest('/auth/verify');
  },
};

// Dashboard API
export const dashboardAPI = {
  async getDashboardData() {
    return apiRequest('/dashboard');
  },
};

// Mood API
export const moodAPI = {
  async getMoods(limit = 10, offset = 0) {
    return apiRequest(`/mood?limit=${limit}&offset=${offset}`);
  },

  async createMood(moodValue: number, note?: string) {
    return apiRequest('/mood', {
      method: 'POST',
      body: JSON.stringify({ mood_value: moodValue, note }),
    });
  },
};

// Steps API
export const stepsAPI = {
  async getSteps(limit = 30, offset = 0) {
    return apiRequest(`/steps?limit=${limit}&offset=${offset}`);
  },

  async createSteps(steps: number, date: string) {
    return apiRequest('/steps', {
      method: 'POST',
      body: JSON.stringify({ steps, date }),
    });
  },
};

// Exercise API
export const exerciseAPI = {
  async getExercises(limit = 20, offset = 0) {
    return apiRequest(`/exercises?limit=${limit}&offset=${offset}`);
  },

  async createExercise(type: string, duration: number, note?: string) {
    return apiRequest('/exercises', {
      method: 'POST',
      body: JSON.stringify({ type, duration, note }),
    });
  },
};

// Habit API
export const habitAPI = {
  async getHabits(limit = 50, offset = 0, habitName?: string) {
    const params = new URLSearchParams({
      limit: limit.toString(),
      offset: offset.toString(),
    });
    
    if (habitName) {
      params.append('habit_name', habitName);
    }
    
    return apiRequest(`/habits?${params.toString()}`);
  },

  async createHabit(habitName: string, status: 'completed' | 'missed') {
    return apiRequest('/habits', {
      method: 'POST',
      body: JSON.stringify({ habit_name: habitName, status }),
    });
  },
};

// Task API
export const taskAPI = {
  async getTasks(limit = 50, offset = 0, status?: 'completed' | 'pending') {
    const params = new URLSearchParams({
      limit: limit.toString(),
      offset: offset.toString(),
    });
    
    if (status) {
      params.append('status', status);
    }
    
    return apiRequest(`/tasks?${params.toString()}`);
  },

  async createTask(title: string, difficulty: 'easy' | 'medium' | 'hard', note?: string) {
    return apiRequest('/tasks', {
      method: 'POST',
      body: JSON.stringify({ title, difficulty, note }),
    });
  },

  async updateTask(
    taskId: number,
    updates: {
      title?: string;
      difficulty?: 'easy' | 'medium' | 'hard';
      status?: 'completed' | 'pending';
      note?: string;
      grade?: number;
    }
  ) {
    return apiRequest('/tasks', {
      method: 'PUT',
      body: JSON.stringify({ taskId, ...updates }),
    });
  },

  async deleteTask(taskId: number) {
    return apiRequest('/tasks', {
      method: 'DELETE',
      body: JSON.stringify({ taskId }),
    });
  },
};

// Admin API
export const adminAPI = {
  async getPendingUsers() {
    return apiRequest('/admin/pending-users');
  },

  async approveUser(userId: number) {
    return apiRequest('/admin/approve-user', {
      method: 'POST',
      body: JSON.stringify({ userId }),
    });
  },

  async rejectUser(userId: number) {
    return apiRequest('/admin/reject-user', {
      method: 'POST',
      body: JSON.stringify({ userId }),
    });
  },
};

// Utility functions
export const utils = {
  // Format date for API (YYYY-MM-DD)
  formatDate(date: Date): string {
    return date.toISOString().split('T')[0];
  },

  // Get today's date in API format
  getToday(): string {
    return this.formatDate(new Date());
  },

  // Check if user is authenticated
  isAuthenticated(): boolean {
    return getAuthToken() !== null;
  },

  // Clear auth token (for logout)
  clearAuth(): void {
    if (typeof document !== 'undefined') {
      document.cookie = 'fluxus-token=; expires=Thu, 01 Jan 1970 00:00:00 UTC; path=/;';
    }
  },
};
