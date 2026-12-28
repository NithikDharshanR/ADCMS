import { toast } from 'sonner';
import { useAuthStore } from '../../store/authStore';

const API_URL = '/api/auth';

export interface User {
  id: number;
  email: string;
  firstName: string;
  lastName: string;
  roles: string[];
}

export interface LoginResponse {
  token: string;
  user: User;
  message?: string;
}

export const authService = {
  async fetchWithAuth(url: string, options: RequestInit = {}) {
    const token = this.getToken();
    const headers = {
      'Content-Type': 'application/json',
      ...(token ? { 'Authorization': `Bearer ${token}` } : {}),
      ...options.headers,
    };

    try {
      const response = await fetch(url, { ...options, headers });
      
      if (response.status === 401) {
        this.logout();
        window.location.href = '/login?expired=true';
        throw new Error('Session expired. Please login again.');
      }

      const data = await response.json();
      
      if (!response.ok) {
        throw new Error(data.message || 'An error occurred');
      }

      return data;
    } catch (error: any) {
      console.error(`Fetch error [${url}]:`, error);
      throw error;
    }
  },

  async login(email: string, password: string): Promise<LoginResponse> {
    try {
      const response = await fetch(`${API_URL}/login`, {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
        },
        body: JSON.stringify({ email, password }),
      });

      const data = await response.json();

      if (!response.ok) {
        throw new Error(data.message || 'Login failed');
      }

      // Store auth data in Zustand store
      useAuthStore.getState().setAuth(data.user, data.token);

      return data;
    } catch (error: any) {
      toast.error(error.message || 'Login failed');
      throw error;
    }
  },

  logout() {
    useAuthStore.getState().logout();
  },

  getCurrentUser(): User | null {
    return useAuthStore.getState().user;
  },

  getToken(): string | null {
    return useAuthStore.getState().token;
  },

  isAuthenticated(): boolean {
    return useAuthStore.getState().isAuthenticated;
  },

  getDashboardPath(roles: string[]): string {
    const normalizedRoles = roles.map(r => r.toUpperCase());
    
    if (normalizedRoles.includes('ADMIN') || normalizedRoles.includes('SUPER_ADMIN')) {
      return '/admin/dashboard';
    }
    if (normalizedRoles.includes('PRINCIPAL')) {
      return '/principal/dashboard';
    }
    if (normalizedRoles.includes('HOD')) {
      return '/hod/dashboard';
    }
    if (normalizedRoles.some(r => ['FACULTY', 'DEPARTMENT', 'DEPT_STAFF', 'COORDINATOR', 'LIBRARY_STAFF', 'FINANCE_STAFF', 'TRANSPORT_STAFF'].includes(r))) {
      return '/faculty/dashboard';
    }
    if (normalizedRoles.includes('STUDENT')) {
      return '/student/dashboard';
    }
    
    return '/';
  }
};
