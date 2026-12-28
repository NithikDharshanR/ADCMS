import { authService } from './authService.ts';
import { toast } from 'sonner';

const API_URL = '/api/users';

export interface User {
  id: number;
  email: string;
  firstName: string;
  lastName: string;
  isActive: boolean;
  createdAt: string;
  role?: string;
  departmentId?: number;
}

export const userService = {
  async getUsers(): Promise<User[]> {
    return authService.fetchWithAuth(API_URL);
  },

  async createUser(data: any): Promise<User> {
    try {
      const payload = {
        email: data.email,
        password: data.password || data.password_hash,
        first_name: data.firstName || data.first_name,
        last_name: data.lastName || data.last_name,
        role: data.role,
        department_id: data.departmentId || data.department_id
      };

      const result = await authService.fetchWithAuth(`${API_URL}`, {
        method: 'POST',
        body: JSON.stringify(payload)
      });
      toast.success('User created successfully');
      return result;
    } catch (error: any) {
      toast.error(error.message || 'Failed to create user');
      throw error;
    }
  },

  async updateUser(id: number, data: Partial<User>): Promise<User> {
    try {
      const payload: any = { ...data };
      if (data.firstName) {
        payload.first_name = data.firstName;
        delete payload.firstName;
      }
      if (data.lastName) {
        payload.last_name = data.lastName;
        delete payload.lastName;
      }
      if (data.isActive !== undefined) {
        payload.is_active = data.isActive;
        delete payload.isActive;
      }

      const result = await authService.fetchWithAuth(`${API_URL}/${id}`, {
        method: 'PUT',
        body: JSON.stringify(payload)
      });
      toast.success('User updated successfully');
      return result;
    } catch (error: any) {
      toast.error(error.message || 'Failed to update user');
      throw error;
    }
  },

  async deleteUser(id: number): Promise<any> {
    try {
      const result = await authService.fetchWithAuth(`${API_URL}/${id}`, {
        method: 'DELETE'
      });
      toast.success('User deleted successfully');
      return result;
    } catch (error: any) {
      toast.error(error.message || 'Failed to delete user');
      throw error;
    }
  }
};
