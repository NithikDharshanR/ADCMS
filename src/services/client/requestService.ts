import { authService } from './authService.ts';
import { toast } from 'sonner';

const API_URL = '/api/requests';

export interface Request {
  id: number;
  studentId: number;
  sessionId: number;
  type: string;
  status: string;
  createdAt: string;
  updatedAt: string;
  session?: {
    id: number;
    name: string;
  };
  approvals?: Approval[];
  studentName?: string;
  studentEmail?: string;
  rollNo?: string;
  departmentName?: string;
  sessionName?: string;
  department?: string;
}

export interface Approval {
  id: number;
  requestId: number;
  roleId: number;
  status: string;
  role?: {
    name: string;
  };
  department?: {
    name: string;
  };
  user?: {
    firstName: string;
    lastName: string;
  };
  remarks?: string;
  actionedAt?: string;
  // Flattened fields used in some dashboards
  roleName?: string;
  approverFirstName?: string;
  approverLastName?: string;
  studentName?: string;
  studentEmail?: string;
  requestType?: string;
}

export const requestService = {
  async getRequests(): Promise<Request[]> {
    return authService.fetchWithAuth(`${API_URL}/my-requests`);
  },

  async getAllRequests(): Promise<Request[]> {
    return authService.fetchWithAuth(API_URL);
  },

  async getRequestById(id: number): Promise<Request> {
    return authService.fetchWithAuth(`${API_URL}/${id}`);
  },

  async createRequest(data: { sessionId?: number; type: string }): Promise<Request> {
    try {
      const result = await authService.fetchWithAuth(`${API_URL}/create`, {
        method: 'POST',
        body: JSON.stringify(data)
      });
      toast.success('Request submitted successfully');
      return result;
    } catch (error: any) {
      toast.error(error.message || 'Failed to create request');
      throw error;
    }
  },

  async reapply(id: number): Promise<Request> {
    try {
      const data = await authService.fetchWithAuth(`${API_URL}/${id}/reapply`, {
        method: 'POST'
      });
      toast.success('Reapplied successfully');
      return data;
    } catch (error: any) {
      toast.error(error.message || 'Failed to reapply');
      throw error;
    }
  }
};
