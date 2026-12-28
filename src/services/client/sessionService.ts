import { authService } from './authService.ts';
import { toast } from 'sonner';

const API_URL = '/api/sessions';

export interface Session {
  id: number;
  name: string;
  startDate: string;
  endDate: string;
  isActive: boolean;
  enrolledStudents?: number;
  clearancesCompleted?: number;
}

export const sessionService = {
  async getSessions(): Promise<Session[]> {
    return authService.fetchWithAuth(API_URL);
  },

  async createSession(name: string, startDate: string, endDate: string): Promise<Session> {
    try {
      const data = await authService.fetchWithAuth(`${API_URL}/create`, {
        method: 'POST',
        body: JSON.stringify({ name, start_date: startDate, end_date: endDate })
      });
      toast.success('Session created successfully');
      return data;
    } catch (error: any) {
      toast.error(error.message || 'Failed to create session');
      throw error;
    }
  },

  async updateSession(id: number, updates: Partial<Session>): Promise<Session> {
    try {
      const payload: any = { ...updates };
      if (updates.startDate) {
        payload.start_date = updates.startDate;
        delete payload.startDate;
      }
      if (updates.endDate) {
        payload.end_date = updates.endDate;
        delete payload.endDate;
      }
      if (updates.isActive !== undefined) {
        payload.is_active = updates.isActive;
        delete payload.isActive;
      }

      const data = await authService.fetchWithAuth(`${API_URL}/${id}`, {
        method: 'PUT',
        body: JSON.stringify(payload)
      });
      toast.success('Session updated successfully');
      return data;
    } catch (error: any) {
      toast.error(error.message || 'Failed to update session');
      throw error;
    }
  },

  async enrollStudents(sessionId: number, studentLoginIds: string[]): Promise<any> {
    try {
      const data = await authService.fetchWithAuth(`${API_URL}/enroll-students`, {
        method: 'POST',
        body: JSON.stringify({ sessionId, studentLoginIds })
      });
      toast.success('Students enrolled successfully');
      return data;
    } catch (error: any) {
      toast.error(error.message || 'Failed to enroll students');
      throw error;
    }
  },

  async assignRoles(sessionId: number, assignments: { userId: number; roleName: string; departmentId?: number; subject?: string }[]): Promise<any> {
    try {
      const data = await authService.fetchWithAuth(`${API_URL}/assign-roles`, {
        method: 'POST',
        body: JSON.stringify({ sessionId, assignments })
      });
      toast.success('Roles assigned successfully');
      return data;
    } catch (error: any) {
      toast.error(error.message || 'Failed to assign roles');
      throw error;
    }
  },

  async uploadHODExcel(file: File): Promise<any> {
    const formData = new FormData();
    formData.append('file', file);

    const token = authService.getToken();
    try {
      const response = await fetch(`${API_URL}/upload-hod-excel`, {
        method: 'POST',
        headers: {
          'Authorization': `Bearer ${token}`,
        },
        body: formData,
      });

      const data = await response.json();
      if (!response.ok) {
        throw new Error(data.message || 'Failed to process Excel file');
      }

      toast.success('Excel file processed successfully');
      return data;
    } catch (error: any) {
      toast.error(error.message || 'Failed to process Excel file');
      throw error;
    }
  }
};
